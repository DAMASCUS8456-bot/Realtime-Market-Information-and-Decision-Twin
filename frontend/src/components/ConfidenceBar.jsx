import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants';

/**
 * Horizontal gauge bars for confidence scores.
 */
export default function ConfidenceBar({ scores }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(false); setTimeout(() => setMounted(true), 200); }, [scores]);

  if (!scores) return null;

  const bars = [
    { label: 'Overall Assessment', value: scores.overall_assessment, color: COLORS.accent_cyan },
    { label: 'Data Quality', value: scores.data_quality, color: scores.data_quality > 60 ? COLORS.bullish : COLORS.bearish },
    ...(scores.scenario_probabilities || []).map((p, i) => ({
      label: `Scenario ${i + 1}`, value: p, color: i === 0 ? COLORS.accent_cyan : i === 1 ? COLORS.bullish : '#F59E0B',
    })),
  ].filter(b => b.value != null);

  return (
    <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 16 }}>Confidence Scores</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(bars.length, 5)}, 1fr)`, gap: 16 }}>
        {bars.map((bar, idx) => (
          <div key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 10, color: COLORS.text_muted }}>{bar.label}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.text_primary, fontFamily: 'JetBrains Mono' }}>{bar.value}%</span>
            </div>
            <div style={{ width: '100%', height: 6, background: COLORS.surface_primary, borderRadius: 3, overflow: 'hidden' }}>
              <div style={{
                width: mounted ? `${bar.value}%` : '0%',
                height: '100%', borderRadius: 3, background: bar.color,
                transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
                transitionDelay: `${idx * 100}ms`,
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
