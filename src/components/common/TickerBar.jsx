import { useMarketData } from '../../context/MarketDataContext';
import { COLORS } from '../../constants';

export default function TickerBar({ glimmering }) {
  const { tickerItems } = useMarketData();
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
          if (item.positive === true) color = COLORS.bullish;
          else if (item.positive === false) color = COLORS.bearish;

          return (
            <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: COLORS.text_muted, textTransform: 'uppercase' }}>{item.label}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_primary, fontFamily: 'JetBrains Mono, monospace' }}>
                {item.value}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '500',
                  color: color,
                  animation: glimmering ? 'glimmer 0.4s ease' : 'none'
                }}
              >
                {item.change}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
