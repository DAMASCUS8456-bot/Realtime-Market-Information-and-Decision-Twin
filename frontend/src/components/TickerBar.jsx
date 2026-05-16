import React from 'react';
import { useMarketData } from '../hooks/useMarketData';
import { COLORS } from '../constants';

export default React.memo(function TickerBar({ glimmering }) {
  const { tickerItems } = useMarketData();
  if (!tickerItems || tickerItems.length === 0) {
    return (
      <div style={{ height: 32, background: COLORS.surface_primary, borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', paddingLeft: 20 }}>
        <span style={{ fontSize: 11, color: COLORS.text_muted }}>Loading market data…</span>
      </div>
    );
  }
  const displayItems = [...tickerItems, ...tickerItems];

  return (
    <div
      style={{
        height: '32px',
        background: COLORS.surface_primary,
        borderBottom: `1px solid ${COLORS.border}`,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '40px',
          animation: 'ticker-scroll 30s linear infinite',
          whiteSpace: 'nowrap',
          paddingRight: '40px'
        }}
      >
        {displayItems.map((item, idx) => {
          let color = COLORS.text_secondary;
          if (item.hasChange) {
            if (item.change > 0) color = COLORS.bullish;
            else if (item.change < 0) color = COLORS.bearish;
          }

          return (
            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: COLORS.text_muted, textTransform: 'uppercase' }}>{item.label}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_primary, fontFamily: 'JetBrains Mono, monospace' }}>
                {item.value}
              </span>
              {item.hasChange && (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '500',
                    color: color,
                    animation: glimmering ? 'glimmer 0.4s ease' : 'none',
                    display: 'flex',
                    gap: '2px'
                  }}
                >
                  {item.change > 0 && <span>+</span>}
                  <span>{item.change.toFixed(2)}</span>
                  <span>%</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
