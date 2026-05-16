import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants';

/**
 * Animated chain-of-thought feed.
 * Each step appears one after another with a brief delay.
 */
export default function ChainOfThought({ steps }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    if (!steps || steps.length === 0) return;
    const timeouts = steps.map((_, idx) =>
      setTimeout(() => setVisibleCount(idx + 1), idx * 500)
    );
    return () => timeouts.forEach(clearTimeout);
  }, [steps]);

  if (!steps || steps.length === 0) return null;

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 16 }}>
        Chain of Thought ({steps.length} steps)
      </div>
      {steps.map((step, idx) => (
        <div
          key={idx}
          style={{
            opacity: idx < visibleCount ? 1 : 0,
            transform: idx < visibleCount ? 'translateY(0)' : 'translateY(12px)',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
            marginBottom: 12,
            padding: '14px 16px',
            background: COLORS.surface_secondary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            borderLeft: `3px solid ${COLORS.accent_cyan}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%', background: COLORS.accent_cyan,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, color: '#000', fontWeight: 700, flexShrink: 0,
            }}>
              {idx + 1}
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.accent_cyan, textTransform: 'uppercase' }}>
              Step {idx + 1}
            </span>
          </div>
          <p style={{ fontSize: 12, color: COLORS.text_secondary, lineHeight: 1.6, margin: 0, paddingLeft: 32 }}>
            {step}
          </p>
        </div>
      ))}
    </div>
  );
}
