import { useState } from 'react';
import { COLORS } from '../../constants';
import ReasoningFeed from './ReasoningFeed';
import ConfidenceGauge from './ConfidenceGauge';

export default function ReasoningBrain() {
  const [economy, setEconomy] = useState('US');
  const [key, setKey] = useState(0);

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <label style={{ fontSize: '11px', color: COLORS.text_muted, marginRight: '8px' }}>Select Economy:</label>
        <select
          value={economy}
          onChange={e => {
            setEconomy(e.target.value);
            setKey(k => k + 1);
          }}
          style={{
            padding: '6px 10px',
            background: COLORS.surface_secondary,
            color: COLORS.accent_cyan,
            border: `1px solid ${COLORS.border}`,
            borderRadius: '4px',
            fontSize: '12px',
            cursor: 'pointer'
          }}
        >
          {['US', 'Pakistan', 'EU', 'China', 'Turkey'].map(e => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '20px' }} key={key}>
        <ReasoningFeed economy={economy} onReRun={() => setKey(k => k + 1)} />
        <ConfidenceGauge economy={economy} />
      </div>
    </div>
  );
}
