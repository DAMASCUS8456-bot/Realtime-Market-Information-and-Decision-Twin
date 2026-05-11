import { SHOCKS } from '../../constants/data';
import { COLORS } from '../../constants';

export default function StressShockSelector({ selectedShock, setSelectedShock, setIntensity }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h3 style={{ fontSize: '11px', fontWeight: '600', color: COLORS.text_muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
        Shock Scenario
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {SHOCKS.map(shock => (
          <button
            key={shock.id}
            onClick={() => {
              setSelectedShock(shock.id);
              setIntensity(75);
            }}
            style={{
              padding: '10px',
              textAlign: 'left',
              background: selectedShock === shock.id ? '#1E3A5F' : COLORS.surface_secondary,
              border: selectedShock === shock.id ? `1px solid ${COLORS.accent_cyan}` : `1px solid ${COLORS.border}`,
              color: selectedShock === shock.id ? COLORS.accent_cyan : COLORS.text_secondary,
              borderRadius: '4px',
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 200ms ease'
            }}
          >
            {shock.label}
          </button>
        ))}
      </div>
    </div>
  );
}
