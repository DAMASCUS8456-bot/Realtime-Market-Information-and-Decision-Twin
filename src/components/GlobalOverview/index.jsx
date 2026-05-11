import { useState, useEffect } from 'react';
import { Globe, RefreshCw, ArrowLeft } from 'lucide-react';
import { COLORS, REGIME_COLORS } from '../../constants';
import { useMarketData } from '../../context/MarketDataContext';
import MetricCard from '../common/MetricCard';
import RegimeMap from './RegimeMap';
import MarketMonitorGrid from './MarketMonitorGrid';

export default function GlobalOverview() {
  const { overviewMetrics, marketData } = useMarketData();
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [displayMetrics, setDisplayMetrics] = useState([]);

  useEffect(() => {
    const economicData = marketData?.economic?.countries;
    
    if (selectedCountry && economicData?.[selectedCountry]) {
      const country = economicData[selectedCountry];
      setDisplayMetrics([
        { 
          label: `${selectedCountry} GDP`, 
          value: country.GDP_Growth !== undefined ? `${country.GDP_Growth}%` : 'N/A', 
          subValue: 'Real GDP Growth', 
          positive: country.GDP_Growth > 0 
        },
        { 
          label: 'Inflation', 
          value: country.Inflation !== undefined ? `${country.Inflation}%` : 'N/A', 
          subValue: 'Annual CPI', 
          positive: country.Inflation < 4 
        },
        { 
          label: 'Unemployment', 
          value: country.Unemployment !== undefined ? `${country.Unemployment}%` : 'N/A', 
          subValue: 'Labor Market', 
          positive: country.Unemployment < 7 
        },
        { 
          label: 'Lending Rate', 
          value: country.Interest_Rate !== undefined ? `${country.Interest_Rate}%` : 'N/A', 
          subValue: 'Bank Interest', 
          positive: country.Interest_Rate < 8 
        },
      ]);
    } else if (selectedCountry) {
      // Temporary loading/fallback state while data is fetching
      setDisplayMetrics([
        { label: `${selectedCountry} GDP`, value: '...', subValue: 'Fetching data', positive: null },
        { label: 'Inflation', value: '...', subValue: 'Fetching data', positive: null },
        { label: 'Unemployment', value: '...', subValue: 'Fetching data', positive: null },
        { label: 'Data Status', value: 'Syncing', subValue: 'World Bank API', positive: true },
      ]);
    } else {
      setDisplayMetrics(overviewMetrics);
    }
  }, [selectedCountry, overviewMetrics, marketData]);

  // Setup global callback for RegimeMap
  useEffect(() => {
    window.onCountrySelect = (data, isReset) => {
      setSelectedCountry(isReset ? null : data.name);
    };
    return () => delete window.onCountrySelect;
  }, []);

  const updateTime = marketData && marketData.timestamp 
    ? new Date(marketData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
    : '14:32 UTC';

  return (
    <div style={{ height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={16} color={COLORS.text_muted} />
          <h2 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            {selectedCountry ? `Economic Profile: ${selectedCountry}` : 'Economic Regime Map'}
          </h2>
          {selectedCountry && (
            <button 
              onClick={() => setSelectedCountry(null)}
              style={{ background: 'none', border: 'none', color: COLORS.accent_cyan, fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '12px' }}
            >
              <ArrowLeft size={12} /> Back to Global
            </button>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#1E3A5F', padding: '4px 10px', borderRadius: '20px' }}>
          <RefreshCw size={12} color={COLORS.accent_cyan} />
          <span style={{ fontSize: '11px', color: COLORS.accent_cyan, fontWeight: '600' }}>{updateTime}</span>
        </div>
      </div>

      <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '20px', border: `1px solid ${COLORS.border}`, marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <RegimeMap />
          
          <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
            {Object.entries(REGIME_COLORS).map(([regime, color]) => (
              <div key={regime} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
                <span style={{ fontSize: '11px', color: COLORS.text_secondary, textTransform: 'capitalize' }}>{regime}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {displayMetrics.map((metric, idx) => (
          <MetricCard key={idx} label={metric.label} value={metric.value} subValue={metric.subValue} positive={metric.positive} />
        ))}
      </div>

      <MarketMonitorGrid selectedCountry={selectedCountry} />
    </div>
  );
}
