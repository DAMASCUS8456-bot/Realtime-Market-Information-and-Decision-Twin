/**
 * GLOBAL DATA SNAPSHOT ASSEMBLER
 * Collects macro, market, and news data from multiple key economies
 * to create a global snapshot used by the Prediction Engine.
 */

const FINNHUB_KEY = 'd805echr01qj3ct94jvgd805echr01qj3ct94k00';
const EXCHANGE_RATE_KEY = '7e310c838aa9e8738b95cf9a';
const MARKETAUX_KEY = '4mcJymPTyVFw1Lv6qwatO5DL2H7mBxyysVXKAxaD';

// Key economies for global snapshot
const KEY_ECONOMIES = [
  { name: 'United States', iso: 'USA', currency: null, etf: 'SPY' },
  { name: 'China', iso: 'CHN', currency: 'CNY', etf: 'MCHI' },
  { name: 'Germany', iso: 'DEU', currency: 'EUR', etf: 'EWG' },
  { name: 'Japan', iso: 'JPN', currency: 'JPY', etf: 'EWJ' },
  { name: 'India', iso: 'IND', currency: 'INR', etf: 'INDA' },
  { name: 'Brazil', iso: 'BRA', currency: 'BRL', etf: 'EWZ' },
  { name: 'United Kingdom', iso: 'GBR', currency: 'GBP', etf: 'EWU' },
  { name: 'Turkey', iso: 'TUR', currency: 'TRY', etf: 'TUR' },
  { name: 'Pakistan', iso: 'PAK', currency: 'PKR', etf: 'PAK' },
  { name: 'Nigeria', iso: 'NGA', currency: 'NGN', etf: 'AFK' },
  { name: 'South Africa', iso: 'ZAF', currency: 'ZAR', etf: 'EZA' },
  { name: 'Argentina', iso: 'ARG', currency: 'ARS', etf: 'ARGT' },
];

// Key commodities
const COMMODITIES = [
  { label: 'Gold', symbol: 'GLD' },
  { label: 'Crude Oil (WTI)', symbol: 'USO' },
  { label: 'Brent Crude', symbol: 'BNO' },
  { label: 'Natural Gas', symbol: 'UNG' },
  { label: 'Copper', symbol: 'CPER' },
  { label: 'Wheat', symbol: 'WEAT' },
];

// World Bank indicator codes
const WB_INDICATORS = [
  { code: 'NY.GDP.MKTP.KD.ZG', label: 'GDP Growth (%)' },
  { code: 'FP.CPI.TOTL.ZG', label: 'Inflation (CPI %)' },
  { code: 'SL.UEM.TOTL.ZS', label: 'Unemployment (%)' },
  { code: 'GC.DOD.TOTL.GD.ZS', label: 'Debt to GDP (%)' },
  { code: 'BN.CAB.XOKA.GD.ZS', label: 'Current Account (% GDP)' },
];

async function fetchWB(iso, code) {
  try {
    const r = await fetch(`https://api.worldbank.org/v2/country/${iso}/indicator/${code}?format=json&mrnev=1`);
    const d = await r.json();
    if (d?.[1]?.[0]?.value != null) return { value: d[1][0].value, date: d[1][0].date };
  } catch (_) {}
  return null;
}

async function fetchQuote(symbol) {
  try {
    const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`);
    const d = await r.json();
    if (d && d.c !== 0) return { price: d.c, change: d.d, pct: d.dp };
  } catch (_) {}
  return null;
}

async function fetchForex(currency) {
  if (!currency) return null;
  try {
    const r = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_KEY}/pair/USD/${currency}`);
    const d = await r.json();
    if (d.result === 'success') return { rate: d.conversion_rate };
  } catch (_) {}
  return null;
}

async function fetchGlobalNews() {
  try {
    const r = await fetch(`https://api.marketaux.com/v1/news/all?search=economy+market+recession+inflation&api_token=${MARKETAUX_KEY}&limit=5`);
    const d = await r.json();
    return (d.data || []).map(n => ({
      title: n.title, source: n.source,
      sentiment: n.entities?.[0]?.sentiment_score ?? 0,
    }));
  } catch (_) { return []; }
}

/**
 * Assembles a global economic snapshot for prediction generation.
 * @param {function} onProgress - callback({ section, status })
 */
export async function assembleGlobalSnapshot(onProgress = () => {}) {
  const start = Date.now();

  // ── 1. Macro data for key economies (parallel per country) ──
  onProgress({ section: 'macro', status: 'fetching' });
  const macroResults = {};
  await Promise.all(KEY_ECONOMIES.map(async (eco) => {
    const results = await Promise.all(
      WB_INDICATORS.map(async (ind) => {
        const val = await fetchWB(eco.iso, ind.code);
        return { label: ind.label, ...val };
      })
    );
    macroResults[eco.name] = results.filter(r => r.value != null);
  }));
  onProgress({ section: 'macro', status: 'done' });

  // ── 2. Market data (indices + commodities + forex, parallel) ──
  onProgress({ section: 'markets', status: 'fetching' });
  const [indexQuotes, commodityQuotes, forexRates] = await Promise.all([
    Promise.all(KEY_ECONOMIES.map(async (eco) => {
      const q = await fetchQuote(eco.etf);
      return q ? { country: eco.name, symbol: eco.etf, ...q } : null;
    })),
    Promise.all(COMMODITIES.map(async (c) => {
      const q = await fetchQuote(c.symbol);
      return q ? { label: c.label, symbol: c.symbol, ...q } : null;
    })),
    Promise.all(KEY_ECONOMIES.filter(e => e.currency).map(async (eco) => {
      const fx = await fetchForex(eco.currency);
      return fx ? { pair: `USD/${eco.currency}`, country: eco.name, ...fx } : null;
    })),
  ]);
  onProgress({ section: 'markets', status: 'done' });

  // ── 3. Global news ──
  onProgress({ section: 'news', status: 'fetching' });
  const news = await fetchGlobalNews();
  onProgress({ section: 'news', status: 'done' });

  return {
    assembledAt: new Date().toISOString(),
    durationMs: Date.now() - start,
    macro: macroResults,
    indices: indexQuotes.filter(Boolean),
    commodities: commodityQuotes.filter(Boolean),
    forex: forexRates.filter(Boolean),
    news,
  };
}
