import React from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, Shield, TrendingUp } from 'lucide-react';
import { COLORS } from '../constants';

/**
 * Rich, expandable prediction card.
 * Collapsed: type badge, statement, confidence bar, timeframe, CID
 * Expanded: supporting/contrary indicators, historical analog, reasoning, cascade
 */
export default function PredictionCard({ prediction, isExpanded, isHighConfidence, typeColor, onToggle }) {
  const p = prediction;
  const confColor = p.confidence >= 70 ? COLORS.bullish : p.confidence >= 45 ? '#F59E0B' : COLORS.bearish;

  return (
    <div
      onClick={onToggle}
      style={{
        background: COLORS.surface_secondary,
        border: `1px solid ${isHighConfidence ? typeColor + '50' : COLORS.border}`,
        borderRadius: 12,
        padding: 20,
        cursor: 'pointer',
        transition: 'all 200ms ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* High-confidence glow */}
      {isHighConfidence && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${typeColor}, transparent)` }} />
      )}

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, marginRight: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 4, textTransform: 'uppercase',
              letterSpacing: '0.08em', background: typeColor + '20', color: typeColor,
            }}>
              {p.type}
            </span>
            <span style={{ fontSize: 10, color: COLORS.text_muted }}>{p.country_or_region}</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text_primary, lineHeight: 1.5 }}>
            {p.prediction_statement}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: confColor, fontFamily: 'JetBrains Mono' }}>
            {p.confidence}%
          </div>
          <div style={{ fontSize: 9, color: COLORS.text_muted, textTransform: 'uppercase' }}>confidence</div>
        </div>
      </div>

      {/* ── Confidence bar ── */}
      <div style={{ width: '100%', height: 4, background: COLORS.surface_primary, borderRadius: 2, marginTop: 14, marginBottom: 14, overflow: 'hidden' }}>
        <div style={{ width: `${p.confidence}%`, height: '100%', borderRadius: 2, background: confColor, transition: 'width 0.6s ease' }} />
      </div>

      {/* ── Footer: timeframe + CID ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, fontSize: 11, color: COLORS.text_muted, alignItems: 'center' }}>
          <span>{p.timeframe_label || `${p.timeframe_days}d`}</span>
          <span>·</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10 }}>
            {p.cid ? `IPFS: ${p.cid}` : `ID: ${p.data_snapshot_hash?.slice(0, 12) || '—'}`}
          </span>
        </div>
        {isExpanded ? <ChevronUp size={14} color={COLORS.text_muted} /> : <ChevronDown size={14} color={COLORS.text_muted} />}
      </div>

      {/* ═══ EXPANDED VIEW ═══ */}
      {isExpanded && (
        <div onClick={e => e.stopPropagation()} style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${COLORS.border}`, cursor: 'default' }}>

          {/* Reasoning Summary */}
          {p.reasoning_summary && (
            <div style={{ fontSize: 12, color: COLORS.text_secondary, lineHeight: 1.6, marginBottom: 18, fontStyle: 'italic', padding: '12px 14px', background: `${COLORS.accent_cyan}06`, borderRadius: 8, borderLeft: `3px solid ${COLORS.accent_cyan}` }}>
              {p.reasoning_summary}
            </div>
          )}

          {/* Supporting Indicators */}
          {p.supporting_indicators?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <TrendingUp size={12} color={COLORS.bullish} />
                <span style={{ fontSize: 10, fontWeight: 600, color: COLORS.bullish, textTransform: 'uppercase' }}>Supporting ({p.supporting_indicators.length})</span>
              </div>
              {p.supporting_indicators.map((si, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: 11, lineHeight: 1.4 }}>
                  <span style={{ color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono', fontWeight: 600, minWidth: 90, flexShrink: 0 }}>
                    {si.value || '—'}
                  </span>
                  <span style={{ color: COLORS.text_secondary }}>
                    <b style={{ color: COLORS.text_primary }}>{si.indicator}:</b> {si.explanation}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Contrary Indicators */}
          {p.contrary_indicators?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Shield size={12} color={COLORS.bearish} />
                <span style={{ fontSize: 10, fontWeight: 600, color: COLORS.bearish, textTransform: 'uppercase' }}>Contrary ({p.contrary_indicators.length})</span>
              </div>
              {p.contrary_indicators.map((ci, i) => (
                <div key={i} style={{ fontSize: 11, color: COLORS.text_secondary, marginBottom: 4, lineHeight: 1.4 }}>
                  <b style={{ color: COLORS.text_primary }}>{ci.indicator}</b> ({ci.value}): {ci.explanation}
                </div>
              ))}
            </div>
          )}

          {/* Historical Analog */}
          {p.historical_analog && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6 }}>Historical Analog</div>
              <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5 }}>{p.historical_analog}</div>
            </div>
          )}

          {/* Invalidation */}
          {p.invalidation_condition && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <AlertTriangle size={12} color='#F59E0B' />
                <span style={{ fontSize: 10, fontWeight: 600, color: '#F59E0B', textTransform: 'uppercase' }}>Invalidation Condition</span>
              </div>
              <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.4 }}>{p.invalidation_condition}</div>
            </div>
          )}

          {/* Cascade Effects */}
          {p.cascade_effects?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6 }}>Cascade Effects</div>
              {p.cascade_effects.map((c, i) => (
                <div key={i} style={{ fontSize: 11, color: COLORS.text_secondary, marginBottom: 3 }}>→ {c}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
