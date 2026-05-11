import React, { createContext, useContext, useState, useEffect } from 'react';
import { TICKER_ITEMS, OVERVIEW_METRICS, NEWS_SENTIMENT } from '../constants/data';

const MarketDataContext = createContext();

export function MarketDataProvider({ children }) {
  const [marketData, setMarketData] = useState(null);
  const [tickerItems, setTickerItems] = useState(TICKER_ITEMS);
  const [overviewMetrics, setOverviewMetrics] = useState(OVERVIEW_METRICS);
  const [newsSentiment, setNewsSentiment] = useState(NEWS_SENTIMENT);

  const [performanceStats, setPerformanceStats] = useState(null);

  const [aiAnalysis, setAiAnalysis] = useState(null);

  useEffect(() => {
    const fetchLatestData = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/analysis/latest');
        const result = await response.json();
        
        // Fetch performance stats too
        try {
          const perfResponse = await fetch('http://localhost:5000/api/performance/stats');
          const perfResult = await perfResponse.json();
          if (perfResult.success) {
            setPerformanceStats(perfResult.data);
          }
        } catch (e) {
          console.warn('Could not fetch performance stats');
        }

        if (result.success && result.data && result.data.data) {
          const payload = result.data.data;
          setMarketData(payload.market_data);
          setAiAnalysis({
            insights: payload.ai_insights,
            fullAnalyses: payload.analyses
          });
          
          const rawData = payload.market_data;
          
          // Map Ticker Items
          if (rawData.major_indices) {
            const newTickers = [];
            
            // Map SPY if available
            if (rawData.stock_market && rawData.stock_market.price) {
              const sm = rawData.stock_market;
              const change = ((sm.price - sm.open) / sm.open) * 100;
              newTickers.push({
                label: 'SPY',
                value: sm.price.toFixed(2),
                change: (change > 0 ? '+' : '') + change.toFixed(2) + '%',
                positive: change >= 0
              });
            }

            Object.entries(rawData.major_indices).forEach(([name, data]) => {
              newTickers.push({
                label: name,
                value: data.price.toLocaleString(undefined, { maximumFractionDigits: 0 }),
                change: (data.change > 0 ? '+' : '') + data.change.toFixed(2) + '%',
                positive: data.change >= 0
              });
            });

            if (rawData.forex && rawData.forex.key_rates && rawData.forex.key_rates.PKR) {
              newTickers.push({
                label: 'USD/PKR',
                value: rawData.forex.key_rates.PKR.toFixed(2),
                change: '0.00%',
                positive: null
              });
            }

            if (newTickers.length > 0) {
              setTickerItems(newTickers);
            }
          }

          // Map News
          if (rawData.news && rawData.news.articles && rawData.news.articles.length > 0) {
            const mappedNews = rawData.news.articles.slice(0, 4).map(article => ({
              source: article.source || 'News',
              time: new Date(article.published).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              title: article.title.length > 50 ? article.title.substring(0, 50) + '...' : article.title,
              sentiment: 'Neutral' // Real sentiment requires AI output parsing, fallback to Neutral
            }));
            setNewsSentiment(mappedNews);
          }
        }
      } catch (error) {
        console.error('Error fetching market data from API, using fallback data:', error);
      }
    };

    fetchLatestData();
    const interval = setInterval(fetchLatestData, 30000); // 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <MarketDataContext.Provider value={{ marketData, tickerItems, overviewMetrics, newsSentiment, performanceStats, aiAnalysis }}>
      {children}
    </MarketDataContext.Provider>
  );
}

export const useMarketData = () => useContext(MarketDataContext);
