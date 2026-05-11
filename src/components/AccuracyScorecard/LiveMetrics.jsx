import { LIVE_METRICS } from '../../constants/data';
import { COLORS } from '../../constants';
import { useMarketData } from '../../context/MarketDataContext';

export default function LiveMetrics() {
  const { performanceStats } = useMarketData();
  const metrics = performanceStats || LIVE_METRICS;

  return (
    <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '24px', border: `1px solid ${COLORS.border}` }}>
      <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: '20px' }}>Live Performance Targets</h3>

      {[
        { label: 'Directional accuracy', value: `${metrics.directional_accuracy}%`, color: COLORS.teal },
        { label: 'Reasoning consistency', value: `${metrics.reasoning_consistency}%`, color: COLORS.teal },
        { label: 'Data freshness', value: `${metrics.data_freshness} min`, color: COLORS.text_primary },
        { label: 'IPFS retrieval', value: `${metrics.ipfs_retrieval}%`, color: COLORS.teal },
        { label: 'Paper trading (virtual $1M)', value: `+$${metrics.paper_trading_pnl.toLocaleString()}`, color: COLORS.teal },
        { label: 'System uptime', value: `${metrics.uptime}%`, color: COLORS.teal }
      ].map((metric, idx) => (
        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '13px', color: COLORS.text_secondary }}>{metric.label}</span>
          <span style={{ fontSize: '14px', fontWeight: '600', color: metric.color, fontFamily: 'JetBrains Mono' }}>
            {metric.value}
          </span>
        </div>
      ))}
    </div>
  );
}
