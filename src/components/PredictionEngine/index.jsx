import { useState } from 'react';
import { PREDICTIONS } from '../../constants/data';
import { COLORS } from '../../constants';
import PredictionCard from './PredictionCard';

export default function PredictionEngine() {
  const [expanded, setExpanded] = useState({});
  const [filter, setFilter] = useState('All');

  const filteredPreds = filter === 'All' ? PREDICTIONS : PREDICTIONS.filter(p => p.type === filter);

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
        {['All', 'Recession', 'Currency', 'Market', 'Commodity'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              background: filter === f ? COLORS.surface_secondary : 'transparent',
              color: filter === f ? COLORS.accent_cyan : COLORS.text_secondary,
              border: filter === f ? `1px solid ${COLORS.accent_cyan}` : `1px solid ${COLORS.border}`,
              borderRadius: '4px',
              fontSize: '11px',
              cursor: 'pointer',
              transition: 'all 200ms ease'
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {filteredPreds.map(pred => (
          <PredictionCard
            key={pred.id}
            prediction={pred}
            isExpanded={expanded[pred.id]}
            onToggle={() => setExpanded(prev => ({ ...prev, [pred.id]: !prev[pred.id] }))}
          />
        ))}
      </div>
    </div>
  );
}
