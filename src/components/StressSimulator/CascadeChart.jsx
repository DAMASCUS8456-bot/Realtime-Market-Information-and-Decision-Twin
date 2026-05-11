import { COLORS } from '../../constants';

export default function CascadeChart({ shock, intensity, animating }) {
  const markets = ['SP500', 'NASDAQ', 'USDPKR', 'Gold', 'Bonds'];
  const cascadeData = shock
    ? markets.map(market => ({
        market,
        impact: shock.cascade[market] * (intensity / 75)
      }))
    : [];

  return (
    <div style={{ flex: 1 }}>
      <h3 style={{ fontSize: '11px', fontWeight: '600', color: COLORS.text_muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
        Cascade Output
      </h3>
      {cascadeData.map((item, idx) => {
        const isPositive = item.impact > 0;
        const barColor = isPositive ? COLORS.teal : COLORS.coral;
        const barWidth = animating ? `${Math.abs((item.impact / 25) * 100)}%` : '0%';

        return (
          <div key={item.market} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '11px', color: COLORS.text_secondary }}>{item.market}</span>
              <span style={{ fontSize: '11px', color: barColor, fontFamily: 'JetBrains Mono, monospace' }}>
                {isPositive ? '+' : ''}{item.impact.toFixed(2)}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                background: COLORS.surface_secondary,
                borderRadius: '3px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: barWidth,
                  height: '100%',
                  background: barColor,
                  transition: animating ? 'width 800ms ease-out' : 'none',
                  transitionDelay: `${idx * 150}ms`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
