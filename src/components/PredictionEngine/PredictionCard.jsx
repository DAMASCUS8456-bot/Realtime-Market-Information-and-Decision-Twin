import { COLORS } from '../../constants';

export default function PredictionCard({ prediction, isExpanded, onToggle }) {
  return (
    <div
      onClick={onToggle}
      style={{
        background: COLORS.surface_secondary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: '8px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 200ms ease',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: '700', color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>{prediction.type}</div>
          <h4 style={{ fontSize: '15px', fontWeight: '600', color: COLORS.text_primary, margin: 0, lineHeight: '1.4' }}>{prediction.text}</h4>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: prediction.confidence > 60 ? COLORS.bullish : COLORS.neutral, fontFamily: 'JetBrains Mono' }}>{prediction.confidence}%</div>
          <div style={{ fontSize: '10px', color: COLORS.text_muted }}>confidence</div>
        </div>
      </div>

      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: COLORS.text_muted }}>
          <span>{prediction.timeframe}</span>
          <span>·</span>
          <span style={{ fontFamily: 'JetBrains Mono' }}>IPFS: {prediction.cid}</span>
        </div>
      </div>
    </div>
  );
}
