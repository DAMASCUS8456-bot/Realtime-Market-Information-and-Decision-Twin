import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Database, Zap, Cpu, TrendingUp, ChevronDown } from 'lucide-react';
import { COMMODITIES_DATA, MACRO_INDICATORS } from '../../constants/data';
import { useMarketData } from '../../context/MarketDataContext';
import { COLORS } from '../../constants';

export default function MarketMonitorGrid({ selectedCountry }) {
  const { newsSentiment, marketData } = useMarketData();
  
  // Filter news by country name
  const displayNews = selectedCountry 
    ? newsSentiment.filter(item => 
        item.title.toLowerCase().includes(selectedCountry.toLowerCase()) || 
        item.source.toLowerCase().includes(selectedCountry.toLowerCase())
      )
    : newsSentiment;

  // Fallback for news if none found for country
  const finalNews = (selectedCountry && displayNews.length === 0) 
    ? [{ title: `No specific news found for ${selectedCountry} in current cycle.`, source: 'System', time: 'Just now', sentiment: 'Neutral' }, ...newsSentiment.slice(0, 3)]
    : displayNews;

  // Dynamic Macro Indicators - Deep Analysis
  const countryMetrics = marketData?.economic?.countries?.[selectedCountry];
  const macroIndicators = selectedCountry ? [
    { label: 'FDI Inflow (% GDP)', value: countryMetrics?.FDI_Inflow ? `${countryMetrics.FDI_Inflow}%` : 'N/A' },
    { label: 'Current Account (% GDP)', value: countryMetrics?.Current_Account ? `${countryMetrics.Current_Account}%` : 'N/A' },
    { label: 'Debt to GNI Ratio', value: countryMetrics?.Debt_to_GNI ? `${countryMetrics.Debt_to_GNI}%` : 'N/A' },
    { label: 'Reserves (Import Mo)', value: countryMetrics?.Reserves_Months ? `${countryMetrics.Reserves_Months} mo` : 'N/A' },
    { label: 'Fiscal Health', value: 'Monitoring', isTag: true }
  ] : MACRO_INDICATORS;

  // Dynamic Commodities / Market for country
  const countryTickers = {
    'USA': { index: 'S&P 500', currency: 'USD' },
    'Pakistan': { index: 'KSE-100', currency: 'PKR' },
    'India': { index: 'NIFTY 50', currency: 'INR' },
    'China': { index: 'SSE Composite', currency: 'CNY' },
    'Germany': { index: 'DAX', currency: 'EUR' },
    'UK': { index: 'FTSE 100', currency: 'GBP' },
    'Japan': { index: 'Nikkei 225', currency: 'JPY' },
    'Brazil': { index: 'IBOVESPA', currency: 'BRL' }
  };

  const selectedTickers = countryTickers[selectedCountry];

  return (
    <div style={{ marginTop: '24px', borderTop: `1px solid ${COLORS.border}`, paddingTop: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Database size={16} color={COLORS.text_muted} />
        <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {selectedCountry ? `${selectedCountry} Monitor Grid` : 'Market monitor grid'}
        </h3>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '20px' }}>
        {/* COMMODITIES / LOCAL MARKET */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '16px', border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Zap size={14} color={COLORS.text_muted} />
            <span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase' }}>
              {selectedCountry ? 'Local Markets' : 'Commodities'}
            </span>
          </div>
          
          {selectedCountry && selectedTickers ? (
            <div style={{ padding: '4px 0' }}>
               <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '11px', color: COLORS.text_muted, marginBottom: '4px' }}>Major Index</div>
                  <div style={{ fontSize: '16px', color: COLORS.accent_cyan, fontWeight: '700' }}>{selectedTickers.index}</div>
               </div>
               <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '11px', color: COLORS.text_muted, marginBottom: '4px' }}>Currency Pair</div>
                  <div style={{ fontSize: '16px', color: COLORS.text_primary, fontWeight: '700' }}>USD/{selectedTickers.currency}</div>
               </div>
               <div style={{ marginTop: '20px', padding: '10px', background: 'rgba(0, 229, 255, 0.05)', borderRadius: '4px', border: '1px dashed rgba(0, 229, 255, 0.2)' }}>
                  <div style={{ fontSize: '10px', color: COLORS.accent_cyan, textTransform: 'uppercase', fontWeight: '600' }}>Regional Outlook</div>
                  <div style={{ fontSize: '11px', color: COLORS.text_secondary, marginTop: '4px' }}>Economic activity in {selectedCountry} is showing signs of stability based on latest API data.</div>
               </div>
            </div>
          ) : (
            COMMODITIES_DATA.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'center', padding: '10px 0', borderBottom: idx === COMMODITIES_DATA.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22` }}>
                <span style={{ fontSize: '12px', color: COLORS.text_primary, fontWeight: '500' }}>{item.name}</span>
                <div style={{ height: '24px', width: '80%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={item.sparkline.map((v, i) => ({ v, i }))}>
                      <Line type="monotone" dataKey="v" stroke={item.positive ? COLORS.accent_cyan : COLORS.bearish} dot={false} strokeWidth={1.5} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '12px', color: COLORS.text_primary, fontWeight: '600', fontFamily: 'JetBrains Mono' }}>{item.value}</span>
                  <span style={{ fontSize: '10px', color: item.positive ? COLORS.bullish : COLORS.bearish, marginLeft: '8px' }}>{item.change}</span>
                </div>
              </div>
            ))
          )}
          {!selectedCountry && (
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <ChevronDown size={16} color={COLORS.text_muted} />
            </div>
          )}
        </div>

        {/* MACRO INDICATORS */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '16px', border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Cpu size={14} color={COLORS.text_muted} />
            <span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase' }}>Macro Indicators</span>
          </div>
          {macroIndicators.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: idx === macroIndicators.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22` }}>
              <span style={{ fontSize: '12px', color: COLORS.text_secondary }}>{item.label}</span>
              {item.isTag ? (
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '12px', background: '#FDE68A', color: '#92400E', fontWeight: '600' }}>{item.value}</span>
              ) : (
                <span style={{ fontSize: '13px', color: COLORS.text_primary, fontWeight: '600', fontFamily: 'JetBrains Mono' }}>{item.value}</span>
              )}
            </div>
          ))}
        </div>

        {/* NEWS SENTIMENT */}
        <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '16px', border: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <TrendingUp size={14} color={COLORS.text_muted} />
            <span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase' }}>{selectedCountry ? `${selectedCountry} News` : 'Global Sentiment'}</span>
          </div>
          {finalNews.map((item, idx) => (
            <div key={idx} style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: idx === finalNews.length - 1 ? 'none' : `1px solid ${COLORS.text_muted}22` }}>
              <div style={{ fontSize: '10px', color: COLORS.text_muted, marginBottom: '4px' }}>{item.source} · {item.time}</div>
              <div style={{ fontSize: '12px', color: COLORS.text_primary, fontWeight: '600', lineHeight: '1.4', marginBottom: '8px' }}>{item.title}</div>
              <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '4px', background: item.sentiment === 'Bearish' ? '#FEE2E2' : '#D1FAE5', color: item.sentiment === 'Bearish' ? '#991B1B' : '#065F46', fontWeight: '600' }}>
                {item.sentiment}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
