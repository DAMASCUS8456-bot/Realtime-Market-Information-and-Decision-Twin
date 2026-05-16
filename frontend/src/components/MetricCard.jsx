import React from 'react';
import { TrendingUp } from 'lucide-react';
import { COLORS } from '../constants';

export default React.memo(function MetricCard({ label, value, subValue, positive, shimmer, regimeAccent }) {
  let color = COLORS.text_secondary;
  if (positive === true) color = COLORS.bullish;
  else if (positive === false) color = COLORS.bearish;

  return (
    <div
      style={{
        background: COLORS.surface_secondary,
        border: `1px solid ${COLORS.border}`,
        borderLeft: regimeAccent ? `4px solid ${regimeAccent}` : `1px solid ${COLORS.border}`,
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '12px',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.accent_cyan}
      onMouseLeave={e => e.currentTarget.style.borderColor = COLORS.border}
    >
      <div style={{ fontSize: '10px', color: COLORS.text_secondary, fontWeight: '400', marginBottom: '8px', opacity: 0.8, textTransform: 'uppercase' }}>
        {label}
      </div>
      
      <div style={{ height: '32px', display: 'flex', alignItems: 'center' }}>
        {shimmer ? (
          <div style={{ 
            width: '60%', height: '24px', borderRadius: '4px',
            backgroundImage: 'linear-gradient(90deg, #1E293B 25%, #334155 50%, #1E293B 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite linear'
          }} />
        ) : (
          <span style={{ 
            fontSize: value == null ? '16px' : '28px', 
            fontWeight: value == null ? '600' : '800', 
            color: value == null ? COLORS.text_muted : COLORS.text_primary, 
            fontFamily: value == null ? 'inherit' : 'JetBrains Mono, monospace' 
          }}>
            {value == null ? 'Unavailable' : value}
          </span>
        )}
      </div>

      {subValue && (
        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
           <div style={{ fontSize: '11px', color: color, display: 'flex', alignItems: 'center', gap: '4px' }}>
            {typeof positive === 'boolean' && (
              positive ? <TrendingUp size={12} /> : <TrendingUp size={12} style={{ transform: 'rotate(180deg)' }} />
            )}
            <span style={{opacity: 0.7}}>Status</span>
          </div>
          <div style={{ fontSize: '9px', color: COLORS.text_muted, background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
            {subValue}
          </div>
        </div>
      )}
    </div>
  );
});
