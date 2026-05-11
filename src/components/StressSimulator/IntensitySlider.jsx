import { COLORS } from '../../constants';

export default function IntensitySlider({ intensity, setIntensity }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <h3 style={{ fontSize: '11px', fontWeight: '600', color: COLORS.text_muted, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          Intensity
        </h3>
        <span style={{ fontSize: '12px', color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono, monospace' }}>
          {intensity} bps / %
        </span>
      </div>
      <input
        type="range"
        min="25"
        max="200"
        step="1"
        value={intensity}
        onChange={e => setIntensity(Number(e.target.value))}
        style={{
          width: '100%',
          cursor: 'pointer'
        }}
      />
    </div>
  );
}
