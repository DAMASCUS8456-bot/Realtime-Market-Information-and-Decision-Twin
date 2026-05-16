import React, { useState, useCallback, useRef } from 'react';
import { Crosshair, RefreshCw, Clock, Database, Zap } from 'lucide-react';
import { COLORS } from '../constants';
import { assembleGlobalSnapshot } from '../utils/globalSnapshot';
import { generatePredictions } from '../api/predictionGenerator';
import PredictionCard from './PredictionCard';

const PHASE = { IDLE: 'idle', ASSEMBLING: 'assembling', GENERATING: 'generating', DONE: 'done', ERROR: 'error' };

export default function PredictionEngine() {
  const [phase, setPhase] = useState(PHASE.IDLE);
  const [progress, setProgress] = useState({});
  const [genStatus, setGenStatus] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState({});
  const [lastGenerated, setLastGenerated] = useState(null);
  const timerRef = useRef(null);

  const startTimer = () => {
    const s = Date.now();
    timerRef.current = setInterval(() => setElapsed(((Date.now() - s) / 1000).toFixed(1)), 100);
  };
  const stopTimer = () => { if (timerRef.current) clearInterval(timerRef.current); };

  const runGeneration = useCallback(async () => {
    setPhase(PHASE.ASSEMBLING);
    setPredictions([]);
    setError(null);
    setElapsed(0);
    setFilter('All');
    startTimer();

    try {
      // Phase 1: Global snapshot
      const snap = await assembleGlobalSnapshot(({ section, status }) => {
        setProgress(p => ({ ...p, [section]: status }));
      });
      setSnapshot(snap);

      // Phase 2: AI prediction generation
      setPhase(PHASE.GENERATING);
      const preds = await generatePredictions(snap, (s) => setGenStatus(s));
      setPredictions(preds);
      setLastGenerated(new Date().toLocaleTimeString());
      setPhase(PHASE.DONE);
    } catch (err) {
      setError(err.message);
      setPhase(PHASE.ERROR);
    } finally {
      stopTimer();
    }
  }, []);

  // Dynamic filter types from actual predictions
  const types = [...new Set(predictions.map(p => p.type))];
  const filtered = filter === 'All' ? predictions : predictions.filter(p => p.type === filter);

  // Confidence stats for high-confidence threshold
  const meanConf = predictions.length > 0 ? predictions.reduce((s, p) => s + (p.confidence || 0), 0) / predictions.length : 0;
  const stdConf = predictions.length > 0 ? Math.sqrt(predictions.reduce((s, p) => s + Math.pow((p.confidence || 0) - meanConf, 2), 0) / predictions.length) : 0;
  const highConfThreshold = meanConf + stdConf;

  // Type colors
  const typeColors = {
    'Recession': '#EF4444', 'Currency Crisis': '#F59E0B', 'Market Crash': '#DC2626',
    'Sovereign Default': '#991B1B', 'Commodity Cycle': '#D97706', 'Inflation Regime': '#F97316',
    'Banking Stress': '#B91C1C', 'Trade Shock': '#0EA5E9', 'Policy Shift': '#8B5CF6',
    'Contagion': '#EC4899',
  };

  return (
    <div>
      {/* ═══ HEADER ═══ */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Crosshair size={20} color={COLORS.accent_cyan} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: COLORS.text_primary, margin: 0 }}>Prediction Engine</h2>
          {lastGenerated && (
            <span style={{ fontSize: 10, color: COLORS.text_muted, marginLeft: 8 }}>Last: {lastGenerated}</span>
          )}
        </div>
        <button onClick={runGeneration} disabled={phase === PHASE.ASSEMBLING || phase === PHASE.GENERATING}
          style={{
            padding: '8px 20px', borderRadius: 6, border: 'none', fontWeight: 700, fontSize: 12,
            cursor: phase === PHASE.ASSEMBLING || phase === PHASE.GENERATING ? 'not-allowed' : 'pointer',
            background: `linear-gradient(135deg, ${COLORS.accent_cyan}, #0088CC)`, color: '#000',
            display: 'flex', alignItems: 'center', gap: 6,
            opacity: phase === PHASE.ASSEMBLING || phase === PHASE.GENERATING ? 0.5 : 1,
          }}
        >
          <Zap size={14} /> Generate Predictions
        </button>
      </div>

      {/* ═══ ASSEMBLY PROGRESS ═══ */}
      {phase === PHASE.ASSEMBLING && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 20, border: `1px solid ${COLORS.border}`, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Database size={14} color={COLORS.accent_cyan} />
            <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text_primary }}>Assembling Global Snapshot</span>
            <span style={{ fontSize: 11, color: COLORS.text_muted, marginLeft: 'auto', fontFamily: 'JetBrains Mono' }}>{elapsed}s</span>
          </div>
          {['macro', 'markets', 'news'].map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: progress[s] === 'done' ? COLORS.bullish : 'transparent',
                border: `2px solid ${progress[s] === 'done' ? COLORS.bullish : COLORS.text_muted}`,
                fontSize: 10, color: progress[s] === 'done' ? '#000' : COLORS.text_muted,
              }}>
                {progress[s] === 'done' ? '✓' : ''}
              </div>
              <span style={{ fontSize: 12, color: progress[s] === 'done' ? COLORS.text_primary : COLORS.text_muted }}>
                {s === 'macro' ? 'Macro indicators (12 economies × World Bank)' : s === 'markets' ? 'Market data (indices + commodities + forex)' : 'Global news signals'}
              </span>
              {progress[s] === 'fetching' && <RefreshCw size={12} color={COLORS.accent_cyan} className="animate-spin" />}
            </div>
          ))}
        </div>
      )}

      {/* ═══ GENERATING ═══ */}
      {phase === PHASE.GENERATING && (
        <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 24, border: `1px solid ${COLORS.accent_cyan}33`, marginBottom: 24, textAlign: 'center' }}>
          <Crosshair size={32} color={COLORS.accent_cyan} style={{ marginBottom: 12 }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text_primary, marginBottom: 8 }}>Generating Predictions…</div>
          <div style={{ fontSize: 12, color: COLORS.text_muted }}>
            Analyzing {snapshot?.indices?.length || 0} indices, {snapshot?.commodities?.length || 0} commodities,{' '}
            {Object.keys(snapshot?.macro || {}).length} economies
          </div>
          {genStatus && <div style={{ fontSize: 11, color: COLORS.accent_cyan, marginTop: 8, fontFamily: 'JetBrains Mono' }}>{genStatus}</div>}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 }}>
            <Clock size={14} color={COLORS.accent_cyan} />
            <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>{elapsed}s</span>
          </div>
        </div>
      )}

      {/* ═══ ERROR ═══ */}
      {phase === PHASE.ERROR && (
        <div style={{ background: 'rgba(255,68,68,0.05)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,68,68,0.2)', marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.bearish, marginBottom: 8 }}>Prediction Generation Failed</div>
          <div style={{ fontSize: 12, color: COLORS.text_muted, marginBottom: 12, lineHeight: 1.5 }}>{error}</div>
          <button onClick={runGeneration} style={{ background: 'transparent', color: COLORS.accent_cyan, border: `1px solid ${COLORS.accent_cyan}`, padding: '6px 16px', borderRadius: 4, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
            Retry
          </button>
        </div>
      )}

      {/* ═══ RESULTS ═══ */}
      {phase === PHASE.DONE && predictions.length > 0 && (
        <>
          {/* Summary bar */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            <div style={{ background: COLORS.surface_secondary, borderRadius: 8, padding: '12px 20px', border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase' }}>Predictions</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.accent_cyan, fontFamily: 'JetBrains Mono' }}>{predictions.length}</div>
            </div>
            <div style={{ background: COLORS.surface_secondary, borderRadius: 8, padding: '12px 20px', border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase' }}>Avg Confidence</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text_primary, fontFamily: 'JetBrains Mono' }}>{meanConf.toFixed(0)}%</div>
            </div>
            <div style={{ background: COLORS.surface_secondary, borderRadius: 8, padding: '12px 20px', border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase' }}>High-Conf Threshold</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.bullish, fontFamily: 'JetBrains Mono' }}>{highConfThreshold.toFixed(0)}%</div>
            </div>
            <div style={{ background: COLORS.surface_secondary, borderRadius: 8, padding: '12px 20px', border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase' }}>Types Detected</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text_primary, fontFamily: 'JetBrains Mono' }}>{types.length}</div>
            </div>
          </div>

          {/* Dynamic filter bar */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            <button onClick={() => setFilter('All')} style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer',
              background: filter === 'All' ? COLORS.accent_cyan : 'transparent',
              color: filter === 'All' ? '#000' : COLORS.text_secondary,
              border: `1px solid ${filter === 'All' ? COLORS.accent_cyan : COLORS.border}`,
            }}>
              All ({predictions.length})
            </button>
            {types.map(t => {
              const count = predictions.filter(p => p.type === t).length;
              return (
                <button key={t} onClick={() => setFilter(t)} style={{
                  padding: '6px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                  background: filter === t ? (typeColors[t] || COLORS.accent_cyan) + '20' : 'transparent',
                  color: filter === t ? (typeColors[t] || COLORS.accent_cyan) : COLORS.text_secondary,
                  border: `1px solid ${filter === t ? (typeColors[t] || COLORS.accent_cyan) : COLORS.border}`,
                }}>
                  {t} ({count})
                </button>
              );
            })}
          </div>

          {/* Prediction cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {filtered.map(pred => (
              <PredictionCard
                key={pred.id}
                prediction={pred}
                isExpanded={!!expanded[pred.id]}
                isHighConfidence={pred.confidence >= highConfThreshold}
                typeColor={typeColors[pred.type] || COLORS.accent_cyan}
                onToggle={() => setExpanded(p => ({ ...p, [pred.id]: !p[pred.id] }))}
              />
            ))}
          </div>
        </>
      )}

      {/* ═══ IDLE ═══ */}
      {phase === PHASE.IDLE && predictions.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: COLORS.text_muted }}>
          <Crosshair size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
          <div style={{ fontSize: 14, marginBottom: 8 }}>Click Generate to begin.</div>
          <div style={{ fontSize: 12 }}>The engine will assemble a global economic snapshot from 12 key economies and generate data-driven predictions via AI.</div>
        </div>
      )}
    </div>
  );
}
