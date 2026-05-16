import { COLORS } from '../constants';
import { useMarketData } from '../hooks/useMarketData';

export default function LiveMetrics() {
  const { performanceStats } = useMarketData();

  // No hardcoded fallback — if no live data, show explicit "not connected" state
  if (!performanceStats) {
    return (
      <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '24px', border: `1px solid ${COLORS.border}` }}>
        <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: '20px' }}>Live Performance Targets</h3>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: 12, color: COLORS.text_muted, marginBottom: 8 }}>No live performance data</div>
          <div style={{ fontSize: 10, color: COLORS.text_muted }}>Performance tracking requires prediction history to compute accuracy metrics.</div>
        </div>
      </div>
    );
  }

  const metrics = [
    { label: 'Directional accuracy', value: performanceStats.directional_accuracy != null ? `${performanceStats.directional_accuracy}%` : null, color: COLORS.teal },
    { label: 'Reasoning consistency', value: performanceStats.reasoning_consistency != null ? `${performanceStats.reasoning_consistency}%` : null, color: COLORS.teal },
    { label: 'Data freshness', value: performanceStats.data_freshness != null ? `${performanceStats.data_freshness} min` : null, color: COLORS.text_primary },
    { label: 'IPFS retrieval', value: performanceStats.ipfs_retrieval != null ? `${performanceStats.ipfs_retrieval}%` : null, color: COLORS.teal },
    { label: 'Paper trading (virtual $1M)', value: performanceStats.paper_trading_pnl != null ? `+$${performanceStats.paper_trading_pnl.toLocaleString()}` : null, color: COLORS.teal },
    { label: 'System uptime', value: performanceStats.uptime != null ? `${performanceStats.uptime}%` : null, color: COLORS.teal },
  ];

  return (
    <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '24px', border: `1px solid ${COLORS.border}` }}>
      <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: '20px' }}>Live Performance Targets</h3>
      {metrics.map((metric, idx) => (
        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '13px', color: COLORS.text_secondary }}>{metric.label}</span>
          <span style={{ fontSize: '14px', fontWeight: '600', color: metric.value ? metric.color : COLORS.text_muted, fontFamily: 'JetBrains Mono' }}>
            {metric.value || 'N/A'}
          </span>
        </div>
      ))}
    </div>
  );
}
