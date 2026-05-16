import React, { createContext, useContext, useState, useEffect } from 'react';

const MarketDataContext = createContext();

const FINNHUB_KEY = 'd805echr01qj3ct94jvgd805echr01qj3ct94k00';
const EXCHANGE_RATE_KEY = '7e310c838aa9e8738b95cf9a';
const MARKETAUX_KEY = '4mcJymPTyVFw1Lv6qwatO5DL2H7mBxyysVXKAxaD';

/**
 * MarketDataProvider — fetches global ticker data from live APIs.
 * No hardcoded fallbacks. If fetches fail, state remains null/empty.
 */
export function MarketDataProvider({ children }) {
  const [marketData, setMarketData] = useState(null);
  const [tickerItems, setTickerItems] = useState([]);
  const [overviewMetrics, setOverviewMetrics] = useState([]);
  const [newsSentiment, setNewsSentiment] = useState([]);
  const [performanceStats, setPerformanceStats] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchTickerData = async () => {
      try {
        // ── Fetch major index quotes from Finnhub ──
        const symbols = [
          { label: 'SPY', symbol: 'SPY' },
          { label: 'QQQ', symbol: 'QQQ' },
          { label: 'GLD', symbol: 'GLD' },
          { label: 'USO', symbol: 'USO' },
        ];

        const results = await Promise.allSettled(
          symbols.map(async (s) => {
            const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${s.symbol}&token=${FINNHUB_KEY}`);
            const data = await res.json();
            if (!data || data.c === 0) return null;
            return {
              label: s.label,
              value: data.c.toFixed(2),
              change: data.dp,
              hasChange: true,
              source: 'Finnhub',
            };
          })
        );

        if (!active) return;

        const tickers = results
          .filter(r => r.status === 'fulfilled' && r.value)
          .map(r => r.value);

        // ── Fetch USD/PKR rate ──
        try {
          const fxRes = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_KEY}/pair/USD/PKR`);
          const fxData = await fxRes.json();
          if (fxData.result === 'success') {
            tickers.push({
              label: 'USD/PKR',
              value: fxData.conversion_rate.toFixed(2),
              hasChange: false,
              source: 'ExchangeRate-API',
            });
          }
        } catch (_) { /* non-critical */ }

        if (tickers.length > 0) {
          setTickerItems(tickers);
          setMarketData({
            timestamp: new Date().toISOString(),
            source: 'Finnhub + ExchangeRate-API',
          });
        }
      } catch (err) {
        console.warn('[MarketDataContext] Ticker fetch failed:', err.message);
      }
    };

    const fetchNews = async () => {
      try {
        const res = await fetch(`https://api.marketaux.com/v1/news/all?search=economy+market&api_token=${MARKETAUX_KEY}&limit=3`);
        const data = await res.json();
        if (!active || !data.data?.length) return;
        setNewsSentiment(data.data.map(item => {
          let sentiment = 'Neutral';
          if (item.entities?.[0]?.sentiment_score > 0.2) sentiment = 'Bullish';
          else if (item.entities?.[0]?.sentiment_score < -0.2) sentiment = 'Bearish';
          return {
            source: item.source || 'News',
            time: new Date(item.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            title: item.title?.length > 60 ? item.title.substring(0, 60) + '…' : item.title,
            sentiment,
            url: item.url,
          };
        }));
      } catch (err) {
        console.warn('[MarketDataContext] News fetch failed:', err.message);
      }
    };

    fetchTickerData();
    fetchNews();

    // Refresh ticker data every 60s, news every 5 minutes
    const tickerInterval = setInterval(fetchTickerData, 60000);
    const newsInterval = setInterval(fetchNews, 300000);

    return () => {
      active = false;
      clearInterval(tickerInterval);
      clearInterval(newsInterval);
    };
  }, []);

  return (
    <MarketDataContext.Provider value={{ marketData, tickerItems, overviewMetrics, newsSentiment, performanceStats, aiAnalysis }}>
      {children}
    </MarketDataContext.Provider>
  );
}

export const useMarketData = () => useContext(MarketDataContext);
