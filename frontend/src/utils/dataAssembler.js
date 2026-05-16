/**
 * DATA ASSEMBLER
 * Collects all available economic data for a country from multiple APIs in parallel.
 * Returns a structured data package that becomes the sole input to the reasoning engine.
 */

const FINNHUB_KEY = 'd805echr01qj3ct94jvgd805echr01qj3ct94k00';
const EXCHANGE_RATE_KEY = '7e310c838aa9e8738b95cf9a';
const MARKETAUX_KEY = '4mcJymPTyVFw1Lv6qwatO5DL2H7mBxyysVXKAxaD';

import { getCountryTickers } from '../constants/tickers';

// ── World Bank indicator fetcher ──────────────────────────
async function fetchWBIndicator(iso3, code, label) {
  try {
    const res = await fetch(
      `https://api.worldbank.org/v2/country/${iso3}/indicator/${code}?format=json&mrnev=1`
    );
    const data = await res.json();
    if (data?.[1]?.[0]?.value != null) {
      return { label, value: data[1][0].value, date: data[1][0].date, source: 'World Bank', available: true };
    }
  } catch (_) {}
  return { label, value: null, date: null, source: 'World Bank', available: false };
}

// ── Finnhub quote fetcher ─────────────────────────────────
async function fetchQuote(symbol, label) {
  try {
    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_KEY}`);
    const data = await res.json();
    if (data && data.c !== 0) {
      return { label, symbol, current: data.c, change: data.d, pctChange: data.dp, source: 'Finnhub', available: true };
    }
  } catch (_) {}
  return { label, symbol, current: null, change: null, pctChange: null, source: 'Finnhub', available: false };
}

// ── ExchangeRate API fetcher ──────────────────────────────
async function fetchForex(currencyCode) {
  if (!currencyCode || currencyCode === 'USD') return { label: 'USD (base)', rate: 1, available: true, source: 'N/A' };
  try {
    const res = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_KEY}/pair/USD/${currencyCode}`);
    const data = await res.json();
    if (data.result === 'success') {
      return { label: `USD/${currencyCode}`, rate: data.conversion_rate, available: true, source: 'ExchangeRate-API' };
    }
  } catch (_) {}
  return { label: `USD/${currencyCode}`, rate: null, available: false, source: 'ExchangeRate-API' };
}

// ── News fetcher ──────────────────────────────────────────
async function fetchNews(countryName) {
  try {
    const res = await fetch(
      `https://api.marketaux.com/v1/news/all?search=${encodeURIComponent(countryName)}&api_token=${MARKETAUX_KEY}&limit=5`
    );
    const data = await res.json();
    if (data.data?.length > 0) {
      return data.data.map(item => ({
        title: item.title,
        source: item.source,
        date: item.published_at,
        sentiment: item.entities?.[0]?.sentiment_score ?? null,
        available: true,
      }));
    }
  } catch (_) {}
  return [];
}

/**
 * Assembles a complete data package for a country.
 * All fetches run in parallel. Returns a structured object with every field
 * marked as available or unavailable so the reasoning engine can account for gaps.
 * 
 * @param {string} countryName - Full country name (e.g. "Brazil")
 * @param {string} iso3 - ISO 3166-1 alpha-3 code (e.g. "BRA")
 * @param {function} onProgress - Callback(section, status) for live progress updates
 * @returns {object} Complete data package
 */
export async function assembleDataPackage(countryName, iso3, onProgress = () => {}) {
  const startTime = Date.now();
  const progress = {};
  const update = (section, status) => {
    progress[section] = status;
    onProgress({ ...progress });
  };

  // ── 1. Macro indicators (World Bank) ──────────────────
  update('macro', 'fetching');
  const macroPromise = Promise.all([
    fetchWBIndicator(iso3, 'NY.GDP.MKTP.KD.ZG', 'GDP Growth Rate (%)'),
    fetchWBIndicator(iso3, 'FP.CPI.TOTL.ZG', 'Inflation Rate (CPI %)'),
    fetchWBIndicator(iso3, 'SL.UEM.TOTL.ZS', 'Unemployment Rate (%)'),
    fetchWBIndicator(iso3, 'BN.CAB.XOKA.GD.ZS', 'Current Account (% GDP)'),
    fetchWBIndicator(iso3, 'GC.BAL.CASH.GD.ZS', 'Fiscal Balance (% GDP)'),
    fetchWBIndicator(iso3, 'GC.DOD.TOTL.GD.ZS', 'Public Debt (% GDP)'),
    fetchWBIndicator(iso3, 'FI.RES.TOTL.MO', 'Reserves (Months Import)'),
    fetchWBIndicator(iso3, 'FR.INR.RINR', 'Real Interest Rate (%)'),
    fetchWBIndicator(iso3, 'BX.KLT.DINV.WD.GD.ZS', 'FDI Inflow (% GDP)'),
    fetchWBIndicator(iso3, 'DT.DOD.DECT.GN.ZS', 'External Debt (% GNI)'),
  ]).then(results => { update('macro', 'done'); return results; });

  // ── 2. Market data (Finnhub + ExchangeRate) ────────────
  update('markets', 'fetching');
  const tickerConfig = getCountryTickers(countryName, iso3);
  const marketPromise = Promise.all([
    ...tickerConfig.instruments.map(inst => fetchQuote(inst.symbol, inst.label)),
    fetchForex(tickerConfig.currency),
  ]).then(results => { update('markets', 'done'); return results; });

  // ── 3. News signals ────────────────────────────────────
  update('news', 'fetching');
  const newsPromise = fetchNews(countryName).then(results => { update('news', 'done'); return results; });

  // ── Execute all in parallel ────────────────────────────
  const [macroIndicators, marketResults, newsItems] = await Promise.all([
    macroPromise, marketPromise, newsPromise,
  ]);

  // Separate market results
  const forexResult = marketResults[marketResults.length - 1];
  const instrumentResults = marketResults.slice(0, -1);

  // ── Compute data quality score ─────────────────────────
  const totalFields = macroIndicators.length + instrumentResults.length + 1 + (newsItems.length > 0 ? 1 : 0);
  const availableFields =
    macroIndicators.filter(m => m.available).length +
    instrumentResults.filter(m => m.available).length +
    (forexResult.available ? 1 : 0) +
    (newsItems.length > 0 ? 1 : 0);
  const dataQuality = Math.round((availableFields / totalFields) * 100);

  return {
    country: countryName,
    iso3,
    assembledAt: new Date().toISOString(),
    assemblyDurationMs: Date.now() - startTime,
    dataQuality,
    macroIndicators,
    marketData: {
      instruments: instrumentResults,
      forex: forexResult,
    },
    news: newsItems,
  };
}
