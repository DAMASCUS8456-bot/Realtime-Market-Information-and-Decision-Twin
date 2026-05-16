import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Database, Zap, Cpu, TrendingUp, AlertCircle, RefreshCw, Clock } from 'lucide-react';
import { COLORS } from '../constants';
import { getCountryTickers } from '../constants/tickers';

// =========================================================================
// API KEYS
// =========================================================================
const FINNHUB_KEY = 'd805echr01qj3ct94jvgd805echr01qj3ct94k00';
const EXCHANGE_RATE_KEY = '7e310c838aa9e8738b95cf9a';

// =========================================================================
// GLOBAL RATE-LIMITED REQUEST QUEUE  (singleton, survives re-renders)
// Finnhub free tier: 60 req/min → safe at 1 req/sec
// =========================================================================
const requestQueue = [];
let isProcessingQueue = false;

const processQueue = async () => {
  if (isProcessingQueue) return;
  isProcessingQueue = true;
  while (requestQueue.length > 0) {
    const task = requestQueue.shift();
    try { await task.execute(); } catch (e) { /* handled by caller */ }
    // 1.1s gap → max ~54 req/min, safely under limit
    await new Promise(r => setTimeout(r, 1100));
  }
  isProcessingQueue = false;
};

const enqueueFetch = (url) => new Promise((resolve, reject) => {
  requestQueue.push({
    execute: async () => {
      try {
        const res = await fetch(url);
        if (res.status === 429) { reject(new Error('RATE_LIMIT')); return; }
        if (!res.ok) { reject(new Error(`HTTP_${res.status}`)); return; }
        resolve(await res.json());
      } catch (e) { reject(e); }
    }
  });
  processQueue();
});

// =========================================================================
// SESSION CACHE  (never evicted, never replaced by errors)
// =========================================================================
const marketsCache = {};   // key: countryName → { data, timestamp }

// =========================================================================
// HELPERS
// =========================================================================
const fmt = (n, d = 2) => n == null ? '' :
  new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);

const fetchMacroIndicator = async (iso3, indicators) => {
  for (const ind of indicators) {
    try {
      const res = await fetch(
        `https://api.worldbank.org/v2/country/${iso3}/indicator/${ind}?format=json&mrnev=1`
      );
      const data = await res.json();
      console.log(`[World Bank API Audit] Raw response for ${ind} (${iso3}):`, data);
      if (data?.[1]?.[0]?.value !== null && data?.[1]?.[0]?.value !== undefined) {
        return { value: data[1][0].value, date: data[1][0].date, code: ind };
      }
    } catch (_) { /* next */ }
  }
  return null;
};

// =========================================================================
// COMPONENT
// =========================================================================
export default React.memo(function MarketMonitorGrid({ selectedCountry, selectedCountryIso }) {
  const [macroData, setMacroData]     = useState([]);
  const [newsData, setNewsData]       = useState([]);
  const [localMarkets, setLocalMarkets] = useState(null);

  const [loadingMacro, setLoadingMacro]     = useState(false);
  const [loadingNews, setLoadingNews]       = useState(false);
  const [loadingMarkets, setLoadingMarkets] = useState(false);

  const [macroError, setMacroError]     = useState(false);
  const [marketsError, setMarketsError] = useState(false);

  const [retryCountdown, setRetryCountdown] = useState(0);
  const timerRef = useRef(null);

  const startCountdown = useCallback(() => {
    setRetryCountdown(30);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setRetryCountdown(p => { if (p <= 1) { clearInterval(timerRef.current); return 0; } return p - 1; });
    }, 1000);
  }, []);

  // ── LOAD LOCAL MARKETS ─────────────────────────────────
  const loadLocalMarkets = useCallback(async (name, iso, activeFlag, force = false) => {
    if (!name) return;

    // Cache-First: always show cached data instantly
    if (marketsCache[name] && !force) {
      if (activeFlag.active) {
        setLocalMarkets(marketsCache[name]);
        setLoadingMarkets(false);
        setMarketsError(false);
      }
      return;
    }

    const config = getCountryTickers(name, iso);
    if (activeFlag.active) { setLoadingMarkets(true); setMarketsError(false); }

    try {
      // ── Fetch all equity / commodity quotes from Finnhub ──
      const quoteResults = await Promise.allSettled(
        config.instruments.map(async (inst) => {
          const data = await enqueueFetch(
            `https://finnhub.io/api/v1/quote?symbol=${inst.symbol}&token=${FINNHUB_KEY}`
          );
          if (!data || data.c === 0) throw new Error('No data');
          return {
            label: inst.label,
            type: inst.type,
            symbol: inst.symbol,
            current: data.c,
            change: data.d,
            pctChange: data.dp,
            source: 'Finnhub',
          };
        })
      );

      const instruments = quoteResults
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value);

      // ── Fetch currency pair from ExchangeRate API ──
      let currencyData = null;
      if (config.currency && config.currency !== 'USD') {
        try {
          const fxRes = await fetch(
            `https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_KEY}/pair/USD/${config.currency}`
          );
          const fxJson = await fxRes.json();
          if (fxJson.result === 'success') {
            currencyData = {
              label: `USD/${config.currency}`,
              type: 'Currency',
              symbol: config.currency,
              current: fxJson.conversion_rate,
              change: null,
              pctChange: null,
              source: 'ExchangeRate-API',
            };
          }
        } catch (_) { /* non-critical */ }
      }

      // Assemble final array
      const allInstruments = [];
      if (instruments.length > 0) allInstruments.push(...instruments);
      if (currencyData) allInstruments.push(currencyData);

      if (allInstruments.length === 0) throw new Error('ALL_FAILED');

      const cached = { data: allInstruments, timestamp: new Date().toLocaleTimeString() };
      marketsCache[name] = cached;

      if (activeFlag.active) {
        setLocalMarkets(cached);
        setMarketsError(false);
      }
    } catch (e) {
      if (activeFlag.active) {
        // NEVER replace existing cache with an error
        if (marketsCache[name]) {
          setLocalMarkets(marketsCache[name]); // stale data stays visible
        } else {
          setMarketsError(true);
          startCountdown();
        }
      }
    } finally {
      if (activeFlag.active) setLoadingMarkets(false);
    }
  }, [startCountdown]);

  // ── MAIN EFFECT ────────────────────────────────────────
  useEffect(() => {
    const flag = { active: true };
    if (!selectedCountryIso || !selectedCountry) {
      setMacroData([]); setNewsData([]); setLocalMarkets(null);
      return;
    }

    // ── Macro Indicators (World Bank, parallel) ──
    (async () => {
      setLoadingMacro(true); setMacroError(false);
      try {
        const [fdi, ca, debt, res, fisc] = await Promise.all([
          fetchMacroIndicator(selectedCountryIso, ['BX.KLT.DINV.WD.GD.ZS', 'BX.KLT.DINV.CD.WD']),
          fetchMacroIndicator(selectedCountryIso, ['BN.CAB.XOKA.GD.ZS', 'BN.CAB.XOKA.CD']),
          fetchMacroIndicator(selectedCountryIso, ['DT.DOD.DECT.GN.ZS', 'GC.DOD.TOTL.GD.ZS']),
          fetchMacroIndicator(selectedCountryIso, ['FI.RES.TOTL.MO', 'FI.RES.XISC.MO']),
          fetchMacroIndicator(selectedCountryIso, ['GC.BAL.CASH.GD.ZS', 'GC.XPN.TOTL.GD.ZS']),
        ]);
        const extractValue = (dataItem, label, suffix = '') => {
          if (!dataItem || dataItem.value === null || dataItem.value === undefined) {
            console.log(`[World Bank API Audit] Extracted ${label}: null (unavailable)`);
            return null;
          }
          const extracted = `${dataItem.value.toFixed(2)}${suffix} (${dataItem.date})`;
          console.log(`[World Bank API Audit] Extracted ${label}:`, extracted);
          return extracted;
        };

        if (!flag.active) return;
        setMacroData([
          { label: 'FDI Inflow', value: extractValue(fdi, 'FDI', '%'), date: fdi?.date },
          { label: 'Current Account', value: extractValue(ca, 'Current Account', '%'), date: ca?.date },
          { label: 'Debt to GNI/GDP', value: extractValue(debt, 'Debt', '%'), date: debt?.date },
          { label: 'Reserves', value: extractValue(res, 'Reserves', ' mo'), date: res?.date },
          { label: 'Fiscal Balance', value: extractValue(fisc, 'Fiscal Balance', '%'), date: fisc?.date, isTag: true, raw: fisc?.value },
        ]);
      } catch (_) { if (flag.active) setMacroError(true); }
      finally { if (flag.active) setLoadingMacro(false); }
    })();

    // ── News (Marketaux) ──
    (async () => {
      setLoadingNews(true);
      try {
        const r = await fetch(
          `https://api.marketaux.com/v1/news/all?search=${encodeURIComponent(selectedCountry)}&api_token=4mcJymPTyVFw1Lv6qwatO5DL2H7mBxyysVXKAxaD&limit=3`
        );
        const j = await r.json();
        if (!flag.active) return;
        if (j.data?.length > 0) {
          setNewsData(j.data.map(item => {
            let sentiment = 'Neutral';
            if (item.entities?.[0]?.sentiment_score > 0.2) sentiment = 'Bullish';
            else if (item.entities?.[0]?.sentiment_score < -0.2) sentiment = 'Bearish';
            return { title: item.title, source: item.source, time: new Date(item.published_at).toLocaleDateString(), sentiment, url: item.url };
          }));
        } else {
          setNewsData([{ title: `No recent news found for ${selectedCountry}.`, source: 'System', time: 'Now', sentiment: 'Neutral' }]);
        }
      } catch (_) {
        if (flag.active) setNewsData([{ title: `Fetch error: Unable to retrieve news.`, source: 'System', time: 'Now', sentiment: 'Neutral' }]);
      } finally { if (flag.active) setLoadingNews(false); }
    })();

    // ── Local Markets ──
    loadLocalMarkets(selectedCountry, selectedCountryIso, flag);

    return () => { flag.active = false; if (timerRef.current) clearInterval(timerRef.current); };
  }, [selectedCountry, selectedCountryIso, loadLocalMarkets]);

  // ── EARLY EXIT ─────────────────────────────────────────
  if (!selectedCountry) return null;

  const instruments = localMarkets?.data || [];
  const majorIndex  = instruments.find(i => i.type === 'Index');
  const others      = instruments.filter(i => i.type !== 'Index');

  // ── RENDER ─────────────────────────────────────────────
  return (
    <div style={{ marginTop: 24, borderTop: `1px solid ${COLORS.border}`, paddingTop: 20 }}>
      {/* SECTION TITLE */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <Database size={16} color={COLORS.text_muted} />
        <h3 style={{ fontSize: 13, fontWeight: 600, color: COLORS.text_primary, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
          {selectedCountry} Monitor Grid
        </h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 20 }}>

        {/* ═══════════ LOCAL MARKETS ═══════════ */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={14} color={COLORS.text_muted} />
              <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase' }}>Local Markets</span>
            </div>
            {localMarkets?.timestamp && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: COLORS.text_muted }}>
                <Clock size={10} /> {localMarkets.timestamp}
              </div>
            )}
          </div>

          <div style={{ flex: 1 }}>
            {/* Loading (only when no cached data) */}
            {loadingMarkets && instruments.length === 0 ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: COLORS.text_muted, fontSize: 12, padding: '20px 0' }}>
                <RefreshCw size={14} className="animate-spin" /> Queuing Finnhub requests…
              </div>

            /* Error (only when no cached data) */
            ) : marketsError && instruments.length === 0 ? (
              <div style={{ background: 'rgba(255,68,68,0.05)', borderRadius: 8, padding: 16, border: '1px solid rgba(255,68,68,0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: COLORS.bearish, marginBottom: 8, fontSize: 12, fontWeight: 600 }}>
                  <AlertCircle size={14} /> Rate Limit Exceeded
                </div>
                <div style={{ fontSize: 11, color: COLORS.text_muted, marginBottom: 12, lineHeight: 1.4 }}>
                  All API sources exhausted. Wait for the rate-limit window to reset.
                </div>
                <button
                  disabled={retryCountdown > 0}
                  onClick={() => loadLocalMarkets(selectedCountry, selectedCountryIso, { active: true }, true)}
                  style={{
                    background: retryCountdown > 0 ? 'rgba(255,255,255,0.05)' : 'transparent',
                    color: retryCountdown > 0 ? COLORS.text_muted : COLORS.accent_cyan,
                    border: `1px solid ${retryCountdown > 0 ? COLORS.text_muted : COLORS.accent_cyan}`,
                    padding: '6px 12px', borderRadius: 4, fontSize: 11, fontWeight: 600,
                    cursor: retryCountdown > 0 ? 'not-allowed' : 'pointer',
                    display: 'flex', gap: 6, alignItems: 'center',
                  }}
                >
                  {retryCountdown > 0 ? <><Clock size={12} /> Retry in {retryCountdown}s</> : 'Retry Fetch'}
                </button>
              </div>

            /* Real data */
            ) : instruments.length > 0 ? (
              <>
                {/* MAJOR INDEX */}
                {majorIndex && (
                  <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${COLORS.border}` }}>
                    <div style={{ fontSize: 11, color: COLORS.text_muted, marginBottom: 6, textTransform: 'uppercase' }}>
                      Major Index · <span style={{ fontStyle: 'italic' }}>{majorIndex.source}</span>
                    </div>
                    <div style={{ fontSize: 20, color: COLORS.accent_cyan, fontWeight: 800, fontFamily: 'JetBrains Mono' }}>{majorIndex.label}</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
                      <span style={{ fontSize: 18, color: COLORS.text_primary, fontWeight: 600, fontFamily: 'JetBrains Mono' }}>
                        {fmt(majorIndex.current)}
                      </span>
                      {majorIndex.change != null && (
                        <span style={{ fontSize: 13, color: majorIndex.change >= 0 ? COLORS.bullish : COLORS.bearish, fontWeight: 600, fontFamily: 'JetBrains Mono' }}>
                          {majorIndex.change >= 0 ? '+' : ''}{fmt(majorIndex.change)} ({majorIndex.pctChange >= 0 ? '+' : ''}{fmt(majorIndex.pctChange)}%)
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* OTHER INSTRUMENTS */}
                {others.map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: idx === others.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22`,
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: 12, color: COLORS.text_primary, fontWeight: 600 }}>{item.label}</span>
                      <span style={{ fontSize: 9, color: COLORS.text_muted, textTransform: 'uppercase', marginTop: 2 }}>
                        {item.type} · {item.source}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: 13, color: COLORS.text_primary, fontWeight: 600, fontFamily: 'JetBrains Mono' }}>
                        {fmt(item.current, item.type === 'Currency' ? 4 : 2)}
                      </span>
                      {item.pctChange != null && (
                        <span style={{ fontSize: 10, color: item.change >= 0 ? COLORS.bullish : COLORS.bearish, fontWeight: 600, fontFamily: 'JetBrains Mono', marginTop: 2 }}>
                          {item.change >= 0 ? '+' : ''}{fmt(item.pctChange)}%
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : null}
          </div>
        </div>

        {/* ═══════════ MACRO INDICATORS ═══════════ */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Cpu size={14} color={COLORS.text_muted} />
            <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase' }}>Supplementary Indicators</span>
            <span style={{ fontSize: 9, color: COLORS.text_muted, marginLeft: 8, fontWeight: 400 }}>(World Bank · Annual · Lagged 1-2yr)</span>
          </div>

          {loadingMacro ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: COLORS.text_muted, fontSize: 12, padding: '20px 0' }}>
              <RefreshCw size={14} className="animate-spin" /> Fetching World Bank Data…
            </div>
          ) : macroError ? (
            <div style={{ color: COLORS.bearish, fontSize: 12, padding: '20px 0' }}>Fetch error — retry</div>
          ) : (
            macroData.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: idx === macroData.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22` }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 12, color: COLORS.text_secondary }}>{item.label}</span>
                  {item.date && <span style={{ fontSize: 9, color: COLORS.text_muted }}>Data: {item.date}</span>}
                </div>
                {item.isTag ? (
                  <span style={{
                    fontSize: 10, padding: '2px 8px', borderRadius: 12, fontWeight: 600,
                    background: item.value == null ? '#1E293B' : (item.raw > 0 ? '#D1FAE5' : '#FEE2E2'),
                    color: item.value == null ? COLORS.text_muted : (item.raw > 0 ? '#065F46' : '#991B1B'),
                  }}>{item.value != null ? item.value : 'Unavailable'}</span>
                ) : (
                  <span style={{ fontSize: 13, color: item.value == null ? COLORS.text_muted : COLORS.text_primary, fontWeight: 600, fontFamily: 'JetBrains Mono' }}>
                    {item.value != null ? item.value : 'Unavailable'}
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* ═══════════ NEWS SENTIMENT ═══════════ */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <TrendingUp size={14} color={COLORS.text_muted} />
            <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase' }}>{selectedCountry} News</span>
          </div>

          {loadingNews ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: COLORS.text_muted, fontSize: 12, padding: '20px 0' }}>
              <RefreshCw size={14} className="animate-spin" /> Querying Local News…
            </div>
          ) : (
            newsData.map((item, idx) => (
              <div key={idx} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: idx === newsData.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22` }}>
                <div style={{ fontSize: 10, color: COLORS.text_muted, marginBottom: 4 }}>{item.source} · {item.time}</div>
                <div style={{ fontSize: 12, color: COLORS.text_primary, fontWeight: 600, lineHeight: 1.4, marginBottom: 8 }} title={item.title}>
                  {item.title.length > 70 ? `${item.title.substring(0, 70)}…` : item.title}
                </div>
                <span style={{
                  fontSize: 10, padding: '2px 8px', borderRadius: 4, fontWeight: 600,
                  background: item.sentiment === 'Bearish' ? '#FEE2E2' : item.sentiment === 'Bullish' ? '#D1FAE5' : '#1E293B',
                  color: item.sentiment === 'Bearish' ? '#991B1B' : item.sentiment === 'Bullish' ? '#065F46' : COLORS.text_muted,
                }}>{item.sentiment}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
});
