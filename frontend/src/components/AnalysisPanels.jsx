import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { COLORS } from '../constants';

/**
 * Renders the secondary analysis sections:
 * - Historical Analog
 * - Indicator Tensions
 * - Global Linkage
 * - Sector Analysis
 * - Policy Options
 * - Shock Transmission
 */
export default function AnalysisPanels({ reasoning }) {
  const [expandedPolicy, setExpandedPolicy] = useState(null);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

      {/* ── Historical Analog ── */}
      {reasoning.historical_analog && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Historical Analog</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.accent_cyan, marginBottom: 10 }}>{reasoning.historical_analog.episode}</div>

          <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6 }}>Similarities</div>
          {reasoning.historical_analog.similarity_factors?.map((f, i) => (
            <div key={i} style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5, marginBottom: 4, paddingLeft: 8, borderLeft: `2px solid ${COLORS.bullish}30` }}>
              {f}
            </div>
          ))}

          <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6, marginTop: 12 }}>What happened next</div>
          <div style={{ fontSize: 11, color: COLORS.text_primary, lineHeight: 1.5, fontWeight: 500 }}>{reasoning.historical_analog.what_happened_next}</div>

          {reasoning.historical_analog.divergence_factors?.length > 0 && (
            <>
              <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 6, marginTop: 12 }}>Key Differences</div>
              {reasoning.historical_analog.divergence_factors.map((f, i) => (
                <div key={i} style={{ fontSize: 11, color: COLORS.bearish, lineHeight: 1.5, marginBottom: 3 }}>• {f}</div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ── Indicator Tensions ── */}
      {reasoning.indicator_tensions?.length > 0 && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Indicator Tensions</div>
          {reasoning.indicator_tensions.map((tension, i) => (
            <div key={i} style={{ marginBottom: 16, paddingBottom: 14, borderBottom: i < reasoning.indicator_tensions.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ArrowUpRight size={12} color={COLORS.bullish} />
                  <span style={{ fontSize: 11, color: COLORS.text_primary, fontWeight: 600 }}>{tension.indicator_a}</span>
                  <span style={{ fontSize: 9, color: COLORS.bullish }}>{tension.direction_a}</span>
                </div>
                <span style={{ fontSize: 10, color: COLORS.text_muted }}>vs</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ArrowDownRight size={12} color={COLORS.bearish} />
                  <span style={{ fontSize: 11, color: COLORS.text_primary, fontWeight: 600 }}>{tension.indicator_b}</span>
                  <span style={{ fontSize: 9, color: COLORS.bearish }}>{tension.direction_b}</span>
                </div>
              </div>
              <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5, paddingLeft: 4 }}>{tension.interpretation}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Global Linkage ── */}
      {reasoning.global_linkage_analysis && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Global Linkage</div>
          <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.6, marginBottom: 12 }}>{reasoning.global_linkage_analysis.summary}</div>
          {reasoning.global_linkage_analysis.commodity_terms_of_trade && (
            <div style={{ fontSize: 11, color: COLORS.text_muted, background: `${COLORS.accent_cyan}08`, padding: '8px 12px', borderRadius: 6, lineHeight: 1.5 }}>
              <span style={{ fontWeight: 600, color: COLORS.accent_cyan }}>Terms of Trade: </span>
              {reasoning.global_linkage_analysis.commodity_terms_of_trade}
            </div>
          )}
        </div>
      )}

      {/* ── Sector Analysis ── */}
      {reasoning.sector_analysis && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Sector Analysis</div>

          <div style={{ fontSize: 10, color: COLORS.bearish, textTransform: 'uppercase', marginBottom: 8 }}>Most Exposed</div>
          {reasoning.sector_analysis.most_exposed_sectors?.map((s, i) => (
            <div key={i} style={{ fontSize: 11, color: COLORS.text_secondary, marginBottom: 6, lineHeight: 1.4 }}>
              <span style={{ fontWeight: 600, color: COLORS.text_primary }}>{s.sector}:</span> {s.explanation}
            </div>
          ))}

          <div style={{ fontSize: 10, color: COLORS.bullish, textTransform: 'uppercase', marginBottom: 8, marginTop: 14 }}>Potential Beneficiaries</div>
          {reasoning.sector_analysis.potential_beneficiaries?.map((s, i) => (
            <div key={i} style={{ fontSize: 11, color: COLORS.text_secondary, marginBottom: 6, lineHeight: 1.4 }}>
              <span style={{ fontWeight: 600, color: COLORS.text_primary }}>{s.sector}:</span> {s.explanation}
            </div>
          ))}
        </div>
      )}

      {/* ── Policy Options ── */}
      {reasoning.policy_options?.length > 0 && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Policy Options</div>
          {reasoning.policy_options.map((policy, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <button
                onClick={() => setExpandedPolicy(expandedPolicy === i ? null : i)}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'transparent', border: 'none', padding: '8px 0', cursor: 'pointer',
                  borderBottom: `1px solid ${COLORS.border}`,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_primary, textAlign: 'left' }}>{policy.action}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10, color: COLORS.accent_cyan, fontWeight: 600 }}>{policy.likelihood}</span>
                  {expandedPolicy === i ? <ChevronDown size={12} color={COLORS.text_muted} /> : <ChevronRight size={12} color={COLORS.text_muted} />}
                </div>
              </button>
              {expandedPolicy === i && (
                <div style={{ padding: '10px 0 10px 12px', borderLeft: `2px solid ${COLORS.accent_cyan}30` }}>
                  <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5, marginBottom: 6 }}><b style={{ color: COLORS.text_primary }}>Rationale:</b> {policy.rationale}</div>
                  <div style={{ fontSize: 11, color: COLORS.text_secondary, lineHeight: 1.5 }}><b style={{ color: COLORS.bearish }}>Tradeoffs:</b> {policy.tradeoffs}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Shock Transmission ── */}
      {reasoning.shock_transmission && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 18, border: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 14 }}>Shock Transmission</div>
          {reasoning.shock_transmission.external_shock_channels?.map((ch, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.5fr 0.5fr', gap: 8, marginBottom: 10, fontSize: 11 }}>
              <div><span style={{ color: COLORS.text_muted, fontSize: 9, textTransform: 'uppercase' }}>Shock</span><br/><span style={{ color: COLORS.text_primary, fontWeight: 600 }}>{ch.shock_type}</span></div>
              <div><span style={{ color: COLORS.text_muted, fontSize: 9, textTransform: 'uppercase' }}>Channel</span><br/><span style={{ color: COLORS.text_secondary }}>{ch.channel}</span></div>
              <div><span style={{ color: COLORS.text_muted, fontSize: 9, textTransform: 'uppercase' }}>Speed</span><br/><span style={{ color: COLORS.accent_cyan }}>{ch.speed}</span></div>
              <div><span style={{ color: COLORS.text_muted, fontSize: 9, textTransform: 'uppercase' }}>Severity</span><br/><span style={{ color: COLORS.bearish }}>{ch.severity}</span></div>
            </div>
          ))}
          {reasoning.shock_transmission.most_vulnerable_channel && (
            <div style={{ fontSize: 11, color: COLORS.bearish, fontWeight: 600, marginTop: 8, padding: '8px 12px', background: 'rgba(255,68,68,0.05)', borderRadius: 6 }}>
              Most Vulnerable: {reasoning.shock_transmission.most_vulnerable_channel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
