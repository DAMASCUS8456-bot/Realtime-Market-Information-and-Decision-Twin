import React, { useState, useCallback, useRef } from 'react';
import { Brain, Globe, RefreshCw, Clock, ChevronDown, Database, Eye, EyeOff } from 'lucide-react';
import { COLORS } from '../constants';
import { assembleDataPackage } from '../utils/dataAssembler';
import { generateReasoning } from '../api/geminiReasoning';
import ChainOfThought from './ChainOfThought';
import ScenarioPanel from './ScenarioPanel';
import AnalysisPanels from './AnalysisPanels';
import ConfidenceBar from './ConfidenceBar';

// ── Country list for the selector ──────────────────────────
const COUNTRIES = [
  { name: 'United States of America', iso: 'USA' },
  { name: 'Brazil', iso: 'BRA' },
  { name: 'Argentina', iso: 'ARG' },
  { name: 'India', iso: 'IND' },
  { name: 'China', iso: 'CHN' },
  { name: 'Germany', iso: 'DEU' },
  { name: 'United Kingdom', iso: 'GBR' },
  { name: 'Japan', iso: 'JPN' },
  { name: 'Pakistan', iso: 'PAK' },
  { name: 'Turkey', iso: 'TUR' },
  { name: 'South Africa', iso: 'ZAF' },
  { name: 'Nigeria', iso: 'NGA' },
  { name: 'Namibia', iso: 'NAM' },
  { name: 'Australia', iso: 'AUS' },
  { name: 'Mexico', iso: 'MEX' },
  { name: 'France', iso: 'FRA' },
  { name: 'South Korea', iso: 'KOR' },
  { name: 'Saudi Arabia', iso: 'SAU' },
  { name: 'Egypt', iso: 'EGY' },
  { name: 'Canada', iso: 'CAN' },
  { name: 'Chile', iso: 'CHL' },
  { name: 'Indonesia', iso: 'IDN' },
  { name: 'Russia', iso: 'RUS' },
];

// ── Phases ──────────────────────────────────────────────────
const PHASE = { IDLE: 'idle', ASSEMBLING: 'assembling', REASONING: 'reasoning', DONE: 'done', ERROR: 'error' };

export default function ReasoningBrain() {
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [assemblyProgress, setAssemblyProgress] = useState({});
  const [dataPackage, setDataPackage] = useState(null);
  const [reasoning, setReasoning] = useState(null);
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [showSourceData, setShowSourceData] = useState(false);
  const [reasoningStatus, setReasoningStatus] = useState('');
  const timerRef = useRef(null);

  const startTimer = () => {
    const start = Date.now();
    timerRef.current = setInterval(() => setElapsed(((Date.now() - start) / 1000).toFixed(1)), 100);
  };
  const stopTimer = () => { if (timerRef.current) clearInterval(timerRef.current); };

  const runAnalysis = useCallback(async () => {
    setPhase(PHASE.ASSEMBLING);
    setReasoning(null);
    setError(null);
    setDataPackage(null);
    setElapsed(0);
    startTimer();

    try {
      // Phase 1: Assemble data
      const dp = await assembleDataPackage(
        selectedCountry.name, selectedCountry.iso,
        (progress) => setAssemblyProgress({ ...progress })
      );
      setDataPackage(dp);

      // Phase 2: Send to Gemini (with fallback chain)
      setPhase(PHASE.REASONING);
      const result = await generateReasoning(dp, (status) => setReasoningStatus(status));
      setReasoning(result);
      setPhase(PHASE.DONE);
    } catch (err) {
      setError(err.message);
      setPhase(PHASE.ERROR);
    } finally {
      stopTimer();
    }
  }, [selectedCountry]);

  const stanceColors = {
    Long: COLORS.bullish, Short: COLORS.bearish, Hedge: '#F59E0B',
    Hold: COLORS.accent_cyan, Avoid: '#EF4444',
  };

  return (
    <div>
      {/* ═══ HEADER BAR ═══ */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Brain size={20} color={COLORS.accent_cyan} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.text_primary, margin: 0 }}>Reasoning Brain</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Country Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={selectedCountry.iso}
              onChange={e => setSelectedCountry(COUNTRIES.find(c => c.iso === e.target.value))}
              style={{
                padding: '8px 32px 8px 12px', background: COLORS.surface_secondary,
                color: COLORS.accent_cyan, border: `1px solid ${COLORS.border}`,
                borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                appearance: 'none',
              }}
            >
              {COUNTRIES.map(c => <option key={c.iso} value={c.iso}>{c.name}</option>)}
            </select>
            <ChevronDown size={14} color={COLORS.text_muted} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          </div>

          {/* Run Button */}
          <button onClick={runAnalysis} disabled={phase === PHASE.ASSEMBLING || phase === PHASE.REASONING}
            style={{
              padding: '8px 20px', borderRadius: 6, border: 'none', fontWeight: 700, fontSize: 12,
              cursor: phase === PHASE.ASSEMBLING || phase === PHASE.REASONING ? 'not-allowed' : 'pointer',
              background: `linear-gradient(135deg, ${COLORS.accent_cyan}, #0088CC)`,
              color: '#000', display: 'flex', alignItems: 'center', gap: 6,
              opacity: phase === PHASE.ASSEMBLING || phase === PHASE.REASONING ? 0.5 : 1,
            }}
          >
            <Globe size={14} /> Analyze {selectedCountry.name.split(' ')[0]}
          </button>
        </div>
      </div>

      {/* ═══ ASSEMBLY PROGRESS ═══ */}
      {phase === PHASE.ASSEMBLING && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 20, border: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Database size={14} color={COLORS.accent_cyan} />
            <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text_primary }}>Assembling Data Package</span>
            <span style={{ fontSize: 11, color: COLORS.text_muted, marginLeft: 'auto' }}>{elapsed}s</span>
          </div>
          {['macro', 'markets', 'news'].map(section => (
            <div key={section} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: assemblyProgress[section] === 'done' ? COLORS.bullish : 'transparent',
                border: `2px solid ${assemblyProgress[section] === 'done' ? COLORS.bullish : COLORS.text_muted}`,
                fontSize: 10, color: assemblyProgress[section] === 'done' ? '#000' : COLORS.text_muted,
              }}>
                {assemblyProgress[section] === 'done' ? '✓' : ''}
              </div>
              <span style={{ fontSize: 12, color: assemblyProgress[section] === 'done' ? COLORS.text_primary : COLORS.text_muted, textTransform: 'capitalize' }}>
                {section === 'macro' ? 'Macroeconomic Indicators (World Bank)' : section === 'markets' ? 'Market Data (Finnhub + Forex)' : 'News Signals (Marketaux)'}
              </span>
              {assemblyProgress[section] === 'fetching' && <RefreshCw size={12} color={COLORS.accent_cyan} className="animate-spin" />}
            </div>
          ))}
        </div>
      )}

      {/* ═══ REASONING IN PROGRESS ═══ */}
      {phase === PHASE.REASONING && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 24, border: `1px solid ${COLORS.accent_cyan}33`, marginBottom: 24, textAlign: 'center' }}>
          <Brain size={32} color={COLORS.accent_cyan} style={{ marginBottom: 12 }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text_primary, marginBottom: 8 }}>Reasoning in progress…</div>
          <div style={{ fontSize: 12, color: COLORS.text_muted }}>
            Analyzing {dataPackage?.macroIndicators?.filter(m => m.available).length || 0} indicators,{' '}
            {dataPackage?.marketData?.instruments?.filter(i => i.available).length || 0} market quotes, and{' '}
            {dataPackage?.news?.length || 0} news signals for {selectedCountry.name}.
          </div>
          {reasoningStatus && (
            <div style={{ fontSize: 11, color: COLORS.accent_cyan, marginTop: 8, fontFamily: 'JetBrains Mono' }}>{reasoningStatus}</div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 }}>
            <Clock size={14} color={COLORS.accent_cyan} />
            <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>{elapsed}s</span>
          </div>
        </div>
      )}

      {/* ═══ ERROR STATE ═══ */}
      {phase === PHASE.ERROR && (
        <div style={{ background: 'rgba(255,68,68,0.05)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,68,68,0.2)', marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.bearish, marginBottom: 8 }}>Reasoning Failed</div>
          <div style={{ fontSize: 12, color: COLORS.text_muted, marginBottom: 12, lineHeight: 1.5 }}>{error}</div>
          <button onClick={runAnalysis} style={{ background: 'transparent', color: COLORS.accent_cyan, border: `1px solid ${COLORS.accent_cyan}`, padding: '6px 16px', borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
            Retry Analysis
          </button>
        </div>
      )}

      {/* ═══ RESULTS ═══ */}
      {phase === PHASE.DONE && reasoning && (
        <div>
          {/* Data quality + recommendation bar */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
            {/* Data Quality */}
            <div style={{ flex: 1, background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 8 }}>Data Quality</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>
                  {reasoning.confidence_scores?.data_quality ?? dataPackage?.dataQuality ?? '—'}
                </span>
                <span style={{ fontSize: 12, color: COLORS.text_muted }}>/100</span>
              </div>
            </div>

            {/* Overall Confidence */}
            <div style={{ flex: 1, background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 8 }}>Assessment Confidence</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: COLORS.text_primary, fontFamily: 'JetBrains Mono' }}>
                  {reasoning.confidence_scores?.overall_assessment ?? '—'}
                </span>
                <span style={{ fontSize: 12, color: COLORS.text_muted }}>/100</span>
              </div>
            </div>

            {/* Recommendation */}
            {reasoning.recommendation && (
              <div style={{ flex: 1.5, background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${stanceColors[reasoning.recommendation.stance] || COLORS.border}40` }}>
                <div style={{ fontSize: 11, color: COLORS.text_muted, textTransform: 'uppercase', marginBottom: 8 }}>Verdict</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{
                    fontSize: 14, fontWeight: 800, padding: '4px 16px', borderRadius: 6,
                    background: `${stanceColors[reasoning.recommendation.stance] || COLORS.accent_cyan}20`,
                    color: stanceColors[reasoning.recommendation.stance] || COLORS.accent_cyan,
                    textTransform: 'uppercase', letterSpacing: '0.1em',
                  }}>
                    {reasoning.recommendation.stance}
                  </span>
                  <span style={{ fontSize: 11, color: COLORS.text_secondary, flex: 1 }}>{reasoning.recommendation.time_horizon}</span>
                </div>
                <div style={{ fontSize: 11, color: COLORS.text_muted, marginTop: 8, lineHeight: 1.4 }}>{reasoning.recommendation.rationale}</div>
              </div>
            )}
          </div>

          {/* Dominant Dynamic */}
          {reasoning.dominant_dynamic && (
            <div style={{ background: `linear-gradient(135deg, ${COLORS.surface_secondary}, ${COLORS.accent_cyan}08)`, borderRadius: 12, padding: 20, border: `1px solid ${COLORS.accent_cyan}30`, marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: COLORS.accent_cyan, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>Dominant Dynamic</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.text_primary, marginBottom: 10 }}>{reasoning.dominant_dynamic.title}</div>
              <div style={{ fontSize: 12, color: COLORS.text_secondary, lineHeight: 1.6, marginBottom: 12 }}>{reasoning.dominant_dynamic.explanation}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {reasoning.dominant_dynamic.indicators_driving_it?.map((ind, i) => (
                  <span key={i} style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, background: `${COLORS.accent_cyan}15`, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Chain of Thought */}
          <ChainOfThought steps={reasoning.chain_of_thought_steps || []} />

          {/* Scenarios */}
          <ScenarioPanel scenarios={reasoning.scenarios || []} />

          {/* Analysis Panels */}
          <AnalysisPanels reasoning={reasoning} />

          {/* Confidence Bars */}
          <ConfidenceBar scores={reasoning.confidence_scores} />

          {/* Key Indicators to Watch */}
          {reasoning.key_indicators_to_watch?.length > 0 && (
            <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 20, border: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', marginBottom: 16 }}>Key Indicators to Watch</div>
              {reasoning.key_indicators_to_watch.map((ind, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < reasoning.key_indicators_to_watch.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
                  <span style={{ fontSize: 12, color: COLORS.text_primary, fontWeight: 600 }}>{ind.indicator}</span>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 11, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>{ind.threshold}</span>
                    <div style={{ fontSize: 10, color: COLORS.text_muted }}>{ind.signal}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* View Source Data Toggle */}
          <button onClick={() => setShowSourceData(!showSourceData)} style={{
            display: 'flex', alignItems: 'center', gap: 6, background: 'transparent',
            color: COLORS.text_muted, border: `1px solid ${COLORS.border}`, padding: '8px 16px',
            borderRadius: 6, fontSize: 11, cursor: 'pointer', marginBottom: 16,
          }}>
            {showSourceData ? <EyeOff size={12} /> : <Eye size={12} />}
            {showSourceData ? 'Hide' : 'View'} Source Data Package
          </button>

          {showSourceData && dataPackage && (
            <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
              <pre style={{ fontSize: 10, color: COLORS.text_secondary, fontFamily: 'JetBrains Mono', whiteSpace: 'pre-wrap', margin: 0, maxHeight: 400, overflow: 'auto' }}>
                {JSON.stringify(dataPackage, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* ═══ IDLE STATE ═══ */}
      {phase === PHASE.IDLE && !reasoning && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: COLORS.text_muted }}>
          <Brain size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
          <div style={{ fontSize: 14, marginBottom: 8 }}>Select a country and click Analyze to begin.</div>
          <div style={{ fontSize: 12 }}>The Reasoning Brain will assemble real economic data and generate deep macroeconomic analysis via Gemini AI.</div>
        </div>
      )}
    </div>
  );
}
