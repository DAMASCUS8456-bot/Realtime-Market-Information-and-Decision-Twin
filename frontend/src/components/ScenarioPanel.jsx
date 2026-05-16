import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants';

/**
 * Renders scenarios as side-by-side cards with probability bars.
 * The highest probability scenario is visually emphasized.
 */
export default function ScenarioPanel({ scenarios }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(false); setTimeout(() => setMounted(true), 100); }, [scenarios]);

  if (!scenarios || scenarios.length === 0) return null;

  const maxProb = Math.max(...scenarios.map(s => s.probability || 0));

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 16 }}>
        Scenario Analysis
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(scenarios.length, 3)}, 1fr)`, gap: 16 }}>
        {scenarios.map((scenario, idx) => {
          const isHighest = scenario.probability === maxProb;
          return (
            <div key={idx} style={{
              background: COLORS.surface_secondary, borderRadius: 12, padding: 18,
              border: `1px solid ${isHighest ? COLORS.accent_cyan + '60' : COLORS.border}`,
              position: 'relative', overflow: 'hidden',
            }}>
              {isHighest && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${COLORS.accent_cyan}, transparent)` }} />
              )}

              <div style={{ fontSize: 13, fontWeight: 700, color: isHighest ? COLORS.accent_cyan : COLORS.text_primary, marginBottom: 10 }}>
                {scenario.label}
              </div>

              {/* Probability bar */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase' }}>Probability</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.text_primary, fontFamily: 'JetBrains Mono' }}>{scenario.probability}%</span>
                </div>
                <div style={{ width: '100%', height: 6, background: COLORS.surface_primary, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    width: mounted ? `${scenario.probability}%` : '0%',
                    height: '100%', borderRadius: 3,
                    background: isHighest ? COLORS.accent_cyan : COLORS.text_muted,
                    transition: 'width 1s cubic-bezier(0.4,0,0.2,1)',
                    transitionDelay: `${idx * 200}ms`,
                  }} />
                </div>
              </div>

              <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5, marginBottom: 14 }}>
                {scenario.description}
              </div>

              {/* Triggers */}
              {scenario.trigger_conditions?.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6 }}>Triggers</div>
                  {scenario.trigger_conditions.map((t, i) => (
                    <div key={i} style={{ fontSize: 10, color: COLORS.text_secondary, paddingLeft: 8, borderLeft: `2px solid ${COLORS.accent_cyan}30`, marginBottom: 4, lineHeight: 1.4 }}>
                      {t}
                    </div>
                  ))}
                </div>
              )}

              {/* Risks */}
              {scenario.key_risks?.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6 }}>Key Risks</div>
                  {scenario.key_risks.map((r, i) => (
                    <div key={i} style={{ fontSize: 10, color: COLORS.bearish, lineHeight: 1.4, marginBottom: 3 }}>• {r}</div>
                  ))}
                </div>
              )}

              {/* Asset implications */}
              {scenario.asset_implications && (
                <div style={{ fontSize: 10, color: COLORS.text_muted, fontStyle: 'italic', borderTop: `1px solid ${COLORS.border}`, paddingTop: 8, marginTop: 8, lineHeight: 1.4 }}>
                  {scenario.asset_implications}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
