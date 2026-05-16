/**
 * LIVE DATA SERVICE
 * Tiered data architecture:
 *   Tier A (Live)       — Alpha Vantage economic indicators (USA, monthly/quarterly)
 *   Tier B (Partial)    — Alpha Vantage + World Bank for G20
 *   Tier C (Historical) — World Bank annual (lagged 1-2 years)
 *
 * Every returned value carries: source, referencePeriod, releasedAt, tier, fetchedAt
 */

// ── API Keys ──────────────────────────────────────────────
const AV_KEY   = '8PO3OJ6Y5844SU19';
const FRED_KEY = '615e5d58e8e497693674a6c5d834f2c4';

// ── In-memory cache with TTL ──────────────────────────────
const cache = {};
function cached(key, ttlMs, fetchFn) {
  const now = Date.now();
  if (cache[key] && (now - cache[key].ts) < ttlMs) return Promise.resolve(cache[key].data);
  return fetchFn().then(data => { cache[key] = { data, ts: now }; return data; });
}

// ── FRED API (browser-safe via CORS proxy or direct) ──────
// FRED supports JSONP but not CORS. We use a public CORS proxy.
// In production, this should be your own backend proxy.
const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';

async function fetchFRED(seriesId) {
  try {
    const url = `${FRED_BASE}?series_id=${seriesId}&api_key=${FRED_KEY}&file_type=json&sort_order=desc&limit=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`FRED ${res.status}`);
    const json = await res.json();
    const obs = json.observations?.[0];
    if (!obs || obs.value === '.') return null;
    return {
      value: parseFloat(obs.value),
      date: obs.date,
      referencePeriod: obs.date,
      source: 'FRED',
    };
  } catch (e) {
    console.warn(`[FRED] Failed for ${seriesId}:`, e.message);
    return null;
  }
}

// ── Alpha Vantage Economic Indicators ─────────────────────
const AV_BASE = 'https://www.alphavantage.co/query';

async function fetchAVEconomic(fn, interval = null, maturity = null) {
  try {
    let url = `${AV_BASE}?function=${fn}&apikey=${AV_KEY}`;
    if (interval) url += `&interval=${interval}`;
    if (maturity) url += `&maturity=${maturity}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`AV ${res.status}`);
    const json = await res.json();
    // AV returns { name, interval, unit, data: [{date, value}, ...] }
    const dataArr = json.data;
    if (!dataArr || dataArr.length === 0) return null;
    const latest = dataArr[0]; // Most recent first
    if (!latest || latest.value === '.' || latest.value === null) return null;
    return {
      value: parseFloat(latest.value),
      date: latest.date,
      referencePeriod: latest.date,
      source: `Alpha Vantage (${fn})`,
      unit: json.unit || '%',
      interval: json.interval || interval,
    };
  } catch (e) {
    console.warn(`[AlphaVantage] Failed for ${fn}:`, e.message);
    return null;
  }
}

// ── World Bank API (historical context only) ──────────────
async function fetchWBHistorical(iso3, code, label) {
  try {
    const res = await fetch(
      `https://api.worldbank.org/v2/country/${iso3}/indicator/${code}?format=json&mrv=5&per_page=5`
    );
    const data = await res.json();
    const records = data?.[1] || [];
    const valid = records.filter(r => r.value !== null);
    if (valid.length === 0) return null;
    return {
      label,
      latest: { value: valid[0].value, date: valid[0].date },
      history: valid.map(r => ({ value: r.value, date: r.date })),
      source: 'World Bank',
      tier: 'historical',
    };
  } catch (_) { return null; }
}

// ── Helper: human-readable "released N days ago" ──────────
function daysAgo(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return '1 day ago';
  return `${diff} days ago`;
}

// ── Helper: determine reference period format ─────────────
function formatRefPeriod(dateStr, frequency) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.toLocaleString('en-US', { month: 'short' });
  if (frequency === 'quarterly') {
    const q = Math.ceil((d.getMonth() + 1) / 3);
    return `Q${q} ${y}`;
  }
  if (frequency === 'monthly') return `${m} ${y}`;
  if (frequency === 'daily') return `${m} ${d.getDate()}, ${y}`;
  return `${y}`;
}

// ── Staleness check ───────────────────────────────────────
function isStaleBeyondThreshold(dateStr, frequency) {
  if (!dateStr) return true;
  const ageMs = Date.now() - new Date(dateStr).getTime();
  const ageDays = ageMs / 86400000;
  if (frequency === 'monthly') return ageDays > 60;
  if (frequency === 'quarterly') return ageDays > 180;
  if (frequency === 'daily') return ageDays > 7;
  return ageDays > 400; // annual
}

// ── COUNTRY TIER CLASSIFICATION ───────────────────────────
// Tier A = USA (full live from Alpha Vantage / FRED)
// Tier B = G20 (partial live where available, World Bank supplemented)
// Tier C = Everyone else (World Bank historical only)
const TIER_A = ['USA'];
const TIER_B = [
  'GBR', 'DEU', 'FRA', 'JPN', 'CHN', 'IND', 'BRA', 'CAN',
  'AUS', 'KOR', 'MEX', 'IDN', 'TUR', 'SAU', 'ZAF', 'ARG',
  'ITA', 'ESP', 'RUS', 'NLD', 'CHE', 'SWE', 'NOR', 'POL',
];

function getCountryTier(iso3) {
  if (TIER_A.includes(iso3)) return 'A';
  if (TIER_B.includes(iso3)) return 'B';
  return 'C';
}

// ── FRED international series mapping ─────────────────────
// FRED hosts thousands of international series from OECD/IMF
const FRED_INTL_SERIES = {
  'GBR': { gdp: 'CLVMNACSCAB1GQGB', cpi: 'GBRCPIALLMINMEI', unemp: 'LRHUTTTTGBM156S' },
  'DEU': { gdp: 'CLVMNACSCAB1GQDE', cpi: 'DEUCPIALLMINMEI', unemp: 'LRHUTTTTDEM156S' },
  'FRA': { gdp: 'CLVMNACSCAB1GQFR', cpi: 'FRACPIALLMINMEI', unemp: 'LRHUTTTTFRM156S' },
  'JPN': { gdp: 'JPNRGDPEXP',        cpi: 'JPNCPIALLMINMEI', unemp: 'LRHUTTTTJPM156S' },
  'CAN': { gdp: 'NAEXKP01CAQ657S',   cpi: 'CANCPIALLMINMEI', unemp: 'LRHUTTTTCAM156S' },
  'AUS': { gdp: 'NAEXKP01AUQ657S',   cpi: 'AUSCPIALLMINMEI', unemp: 'LRHUTTTTAUM156S' },
  'KOR': { gdp: 'NAEXKP01KRQ657S',   cpi: 'KORCPIALLMINMEI', unemp: 'LRHUTTTTKRM156S' },
  'ITA': { gdp: 'CLVMNACSCAB1GQIT',  cpi: 'ITACPIALLMINMEI', unemp: 'LRHUTTTTITM156S' },
  'ESP': { gdp: 'CLVMNACSCAB1GQES',  cpi: 'ESPCPIALLMINMEI', unemp: 'LRHUTTTTESM156S' },
  'CHE': { gdp: 'NAEXKP01CHQ657S',   cpi: 'CHECPIALLMINMEI', unemp: 'LRHUTTTTCHM156S' },
  'SWE': { gdp: 'NAEXKP01SEQ657S',   cpi: 'SWECPIALLMINMEI', unemp: 'LRHUTTTTSE M156S' },
  'NOR': { gdp: 'NAEXKP01NOQ657S',   cpi: 'NORCPIALLMINMEI', unemp: 'LRHUTTTTN0M156S' },
  'MEX': { gdp: 'NAEXKP01MXQ657S',   cpi: 'MEXCPIALLMINMEI', unemp: 'LRHUTTTTMXM156S' },
  'BRA': { cpi: 'BRACPIALLMINMEI' },
  'IND': { cpi: 'INDCPIALLMINMEI' },
  'CHN': { cpi: 'CHNCPIALLMINMEI' },
  'ZAF': { cpi: 'ZAFCPIALLMINMEI', unemp: 'LRHUTTTTZAM156S' },
  'TUR': { cpi: 'TURCPIALLMINMEI', unemp: 'LRHUTTTTTUM156S' },
  'POL': { cpi: 'POLCPIALLMINMEI' },
  'NLD': { cpi: 'NLDCPIALLMINMEI' },
  'IDN': { cpi: 'IDNCPIALLMINMEI' },
};

// ── World Bank indicator codes ────────────────────────────
const WB_INDICATORS = {
  gdp:     { code: 'NY.GDP.MKTP.KD.ZG', label: 'GDP Growth (%)' },
  cpi:     { code: 'FP.CPI.TOTL.ZG',    label: 'Inflation (CPI %)' },
  unemp:   { code: 'SL.UEM.TOTL.ZS',    label: 'Unemployment (%)' },
  ca:      { code: 'BN.CAB.XOKA.GD.ZS', label: 'Current Account (% GDP)' },
  debt:    { code: 'GC.DOD.TOTL.GD.ZS', label: 'Public Debt (% GDP)' },
  fdi:     { code: 'BX.KLT.DINV.WD.GD.ZS', label: 'FDI Inflow (% GDP)' },
  reserves:{ code: 'FI.RES.TOTL.MO',    label: 'Reserves (Months Import)' },
};

// ═══════════════════════════════════════════════════════════
// MAIN EXPORT: Fetch live economic indicators for a country
// ═══════════════════════════════════════════════════════════

/**
 * @param {string} countryName  - Full name
 * @param {string} iso3         - ISO alpha-3 code
 * @param {function} onProgress - callback({ indicator, status })
 * @returns {object} { tier, indicators: [{ label, value, source, referencePeriod, releasedAgo, frequency, isStale, tier, history[] }] }
 */
export async function fetchLiveIndicators(countryName, iso3, onProgress = () => {}) {
  const tier = getCountryTier(iso3);
  const cacheKey = `live_${iso3}`;
  const ttl = tier === 'A' ? 300000 : tier === 'B' ? 600000 : 1800000; // 5min / 10min / 30min

  return cached(cacheKey, ttl, async () => {
    const indicators = [];

    if (tier === 'A') {
      // ── USA: Full Alpha Vantage + FRED coverage ──
      onProgress({ indicator: 'GDP', status: 'fetching' });

      const [gdpAV, cpiAV, unempAV, fedRate, yield10y, yield2y] = await Promise.all([
        fetchAVEconomic('REAL_GDP', 'quarterly'),
        fetchAVEconomic('CPI', 'monthly'),
        fetchAVEconomic('UNEMPLOYMENT'),
        fetchAVEconomic('FEDERAL_FUNDS_RATE', 'monthly'),
        fetchAVEconomic('TREASURY_YIELD', 'daily', '10year'),
        fetchAVEconomic('TREASURY_YIELD', 'daily', '2year'),
      ]);

      onProgress({ indicator: 'GDP', status: 'done' });

      // Also fetch World Bank for historical context
      onProgress({ indicator: 'Historical', status: 'fetching' });
      const [wbGdp, wbCpi, wbUnemp] = await Promise.all([
        fetchWBHistorical(iso3, WB_INDICATORS.gdp.code, WB_INDICATORS.gdp.label),
        fetchWBHistorical(iso3, WB_INDICATORS.cpi.code, WB_INDICATORS.cpi.label),
        fetchWBHistorical(iso3, WB_INDICATORS.unemp.code, WB_INDICATORS.unemp.label),
      ]);
      onProgress({ indicator: 'Historical', status: 'done' });

      const buildIndicator = (live, wb, label, freq) => ({
        label,
        value: live?.value ?? null,
        formatted: live ? `${live.value.toFixed(2)}%` : null,
        source: live?.source || null,
        referencePeriod: formatRefPeriod(live?.date, freq),
        releasedAgo: daysAgo(live?.date),
        frequency: freq,
        isStale: live ? isStaleBeyondThreshold(live.date, freq) : true,
        tier: live ? 'live' : 'unavailable',
        history: wb?.history || [],
        rawDate: live?.date || null,
        fetchedAt: new Date().toISOString(),
      });

      indicators.push(buildIndicator(gdpAV, wbGdp, 'GDP Growth', 'quarterly'));
      indicators.push(buildIndicator(cpiAV, wbCpi, 'Inflation (CPI)', 'monthly'));
      indicators.push(buildIndicator(unempAV, wbUnemp, 'Unemployment', 'monthly'));

      if (fedRate) {
        indicators.push({
          label: 'Fed Funds Rate',
          value: fedRate.value,
          formatted: `${fedRate.value.toFixed(2)}%`,
          source: fedRate.source,
          referencePeriod: formatRefPeriod(fedRate.date, 'monthly'),
          releasedAgo: daysAgo(fedRate.date),
          frequency: 'monthly',
          isStale: isStaleBeyondThreshold(fedRate.date, 'monthly'),
          tier: 'live',
          history: [],
          rawDate: fedRate.date,
          fetchedAt: new Date().toISOString(),
        });
      }

      if (yield10y) {
        indicators.push({
          label: '10Y Treasury Yield',
          value: yield10y.value,
          formatted: `${yield10y.value.toFixed(2)}%`,
          source: yield10y.source,
          referencePeriod: formatRefPeriod(yield10y.date, 'daily'),
          releasedAgo: daysAgo(yield10y.date),
          frequency: 'daily',
          isStale: isStaleBeyondThreshold(yield10y.date, 'daily'),
          tier: 'live',
          history: [],
          rawDate: yield10y.date,
          fetchedAt: new Date().toISOString(),
        });
      }

      if (yield2y && yield10y) {
        const spread = yield10y.value - yield2y.value;
        indicators.push({
          label: '2s10s Yield Spread',
          value: spread,
          formatted: `${spread >= 0 ? '+' : ''}${(spread * 100).toFixed(0)} bps`,
          source: 'Computed from TREASURY_YIELD',
          referencePeriod: formatRefPeriod(yield10y.date, 'daily'),
          releasedAgo: daysAgo(yield10y.date),
          frequency: 'daily',
          isStale: false,
          tier: 'live',
          history: [],
          rawDate: yield10y.date,
          fetchedAt: new Date().toISOString(),
        });
      }

    } else if (tier === 'B') {
      // ── G20: FRED international series where available + World Bank ──
      onProgress({ indicator: 'FRED International', status: 'fetching' });

      const fredSeries = FRED_INTL_SERIES[iso3] || {};
      const [fredGdp, fredCpi, fredUnemp] = await Promise.all([
        fredSeries.gdp ? fetchFRED(fredSeries.gdp) : Promise.resolve(null),
        fredSeries.cpi ? fetchFRED(fredSeries.cpi) : Promise.resolve(null),
        fredSeries.unemp ? fetchFRED(fredSeries.unemp) : Promise.resolve(null),
      ]);

      onProgress({ indicator: 'FRED International', status: 'done' });

      // World Bank for supplementary + historical
      onProgress({ indicator: 'World Bank', status: 'fetching' });
      const wbAll = await Promise.all(
        Object.entries(WB_INDICATORS).map(async ([key, { code, label }]) => {
          const wb = await fetchWBHistorical(iso3, code, label);
          return { key, wb };
        })
      );
      onProgress({ indicator: 'World Bank', status: 'done' });

      const wbMap = {};
      wbAll.forEach(({ key, wb }) => { wbMap[key] = wb; });

      // GDP — prefer FRED, else World Bank
      const gdpLive = fredGdp;
      const gdpWB = wbMap.gdp;
      indicators.push({
        label: 'GDP Growth',
        value: gdpLive?.value ?? gdpWB?.latest?.value ?? null,
        formatted: gdpLive ? `${gdpLive.value.toFixed(2)}%` : gdpWB?.latest ? `${gdpWB.latest.value.toFixed(2)}%` : null,
        source: gdpLive ? 'FRED' : gdpWB ? 'World Bank (Annual)' : null,
        referencePeriod: gdpLive ? formatRefPeriod(gdpLive.date, 'quarterly') : gdpWB?.latest ? gdpWB.latest.date : null,
        releasedAgo: daysAgo(gdpLive?.date || gdpWB?.latest?.date),
        frequency: gdpLive ? 'quarterly' : 'annual',
        isStale: gdpLive ? isStaleBeyondThreshold(gdpLive.date, 'quarterly') : true,
        tier: gdpLive ? 'live' : gdpWB ? 'historical' : 'unavailable',
        history: gdpWB?.history || [],
        rawDate: gdpLive?.date || gdpWB?.latest?.date,
        fetchedAt: new Date().toISOString(),
      });

      // CPI — prefer FRED, else World Bank
      const cpiLive = fredCpi;
      const cpiWB = wbMap.cpi;
      indicators.push({
        label: 'Inflation (CPI)',
        value: cpiLive?.value ?? cpiWB?.latest?.value ?? null,
        formatted: cpiLive ? `${cpiLive.value.toFixed(2)}%` : cpiWB?.latest ? `${cpiWB.latest.value.toFixed(2)}%` : null,
        source: cpiLive ? 'FRED (OECD via FRED)' : cpiWB ? 'World Bank (Annual)' : null,
        referencePeriod: cpiLive ? formatRefPeriod(cpiLive.date, 'monthly') : cpiWB?.latest ? cpiWB.latest.date : null,
        releasedAgo: daysAgo(cpiLive?.date || cpiWB?.latest?.date),
        frequency: cpiLive ? 'monthly' : 'annual',
        isStale: cpiLive ? isStaleBeyondThreshold(cpiLive.date, 'monthly') : true,
        tier: cpiLive ? 'live' : cpiWB ? 'historical' : 'unavailable',
        history: cpiWB?.history || [],
        rawDate: cpiLive?.date || cpiWB?.latest?.date,
        fetchedAt: new Date().toISOString(),
      });

      // Unemployment — prefer FRED, else World Bank
      const unempLive = fredUnemp;
      const unempWB = wbMap.unemp;
      indicators.push({
        label: 'Unemployment',
        value: unempLive?.value ?? unempWB?.latest?.value ?? null,
        formatted: unempLive ? `${unempLive.value.toFixed(2)}%` : unempWB?.latest ? `${unempWB.latest.value.toFixed(2)}%` : null,
        source: unempLive ? 'FRED (OECD via FRED)' : unempWB ? 'World Bank (Annual)' : null,
        referencePeriod: unempLive ? formatRefPeriod(unempLive.date, 'monthly') : unempWB?.latest ? unempWB.latest.date : null,
        releasedAgo: daysAgo(unempLive?.date || unempWB?.latest?.date),
        frequency: unempLive ? 'monthly' : 'annual',
        isStale: unempLive ? isStaleBeyondThreshold(unempLive.date, 'monthly') : true,
        tier: unempLive ? 'live' : unempWB ? 'historical' : 'unavailable',
        history: unempWB?.history || [],
        rawDate: unempLive?.date || unempWB?.latest?.date,
        fetchedAt: new Date().toISOString(),
      });

      // World Bank only indicators
      ['ca', 'debt', 'fdi', 'reserves'].forEach(key => {
        const wb = wbMap[key];
        if (wb) {
          indicators.push({
            label: wb.label,
            value: wb.latest.value,
            formatted: key === 'reserves' ? `${wb.latest.value.toFixed(1)} mo` : `${wb.latest.value.toFixed(2)}%`,
            source: 'World Bank (Annual)',
            referencePeriod: wb.latest.date,
            releasedAgo: daysAgo(wb.latest.date + '-06-30'),
            frequency: 'annual',
            isStale: true,
            tier: 'historical',
            history: wb.history,
            rawDate: wb.latest.date,
            fetchedAt: new Date().toISOString(),
          });
        }
      });

    } else {
      // ── Tier C: World Bank historical only ──
      onProgress({ indicator: 'World Bank', status: 'fetching' });
      const wbAll = await Promise.all(
        Object.entries(WB_INDICATORS).map(async ([key, { code, label }]) => {
          const wb = await fetchWBHistorical(iso3, code, label);
          return { key, wb };
        })
      );
      onProgress({ indicator: 'World Bank', status: 'done' });

      wbAll.forEach(({ key, wb }) => {
        if (wb) {
          indicators.push({
            label: wb.label,
            value: wb.latest.value,
            formatted: key === 'reserves' ? `${wb.latest.value.toFixed(1)} mo` : `${wb.latest.value.toFixed(2)}%`,
            source: 'World Bank (Annual)',
            referencePeriod: wb.latest.date,
            releasedAgo: daysAgo(wb.latest.date + '-06-30'),
            frequency: 'annual',
            isStale: true,
            tier: 'historical',
            history: wb.history,
            rawDate: wb.latest.date,
            fetchedAt: new Date().toISOString(),
          });
        }
      });
    }

    return {
      country: countryName,
      iso3,
      tier,
      tierLabel: tier === 'A' ? 'Full Live Coverage' : tier === 'B' ? 'Partial Live + Historical' : 'Historical Only (Annual)',
      indicators,
      fetchedAt: new Date().toISOString(),
    };
  });
}

export { getCountryTier, daysAgo, formatRefPeriod, isStaleBeyondThreshold };
