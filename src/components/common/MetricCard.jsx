import { TrendingUp } from 'lucide-react';
import { COLORS } from '../../constants';

export default function MetricCard({ label, value, subValue, positive }) {
  let color = COLORS.text_secondary;
  if (positive === true) color = COLORS.bullish;
  else if (positive === false) color = COLORS.bearish;

  return (
    <div
      style={{
        background: COLORS.surface_secondary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.accent_cyan}
      onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.border}
    >
      <div style={{ fontSize: '11px', color: COLORS.text_secondary, fontWeight: '500', marginBottom: '8px' }}>
        {label}
      </div>
      <div style={{ fontSize: '24px', fontWeight: '700', color: COLORS.text_primary, fontFamily: 'JetBrains Mono, monospace' }}>
        {value}
      </div>
      {subValue && (
        <div style={{ fontSize: '11px', color: color, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          {positive ? <TrendingUp size={12} /> : <TrendingUp size={12} style={{ transform: 'rotate(180deg)' }} />}
          {subValue}
        </div>
      )}
    </div>
  );
}
