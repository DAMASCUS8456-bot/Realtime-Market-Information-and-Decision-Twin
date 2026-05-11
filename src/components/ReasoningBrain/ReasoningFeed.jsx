import { useState, useEffect, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { REASONING_STEPS } from '../../constants/data';
import { COLORS } from '../../constants';
import { useMarketData } from '../../context/MarketDataContext';

export default function ReasoningFeed({ economy, onReRun }) {
  const { aiAnalysis } = useMarketData();
  const [visibleSteps, setVisibleSteps] = useState(0);

  const steps = useMemo(() => {
    // Check if we have promoted steps in the aggregated insights
    if (aiAnalysis?.insights?.steps?.length > 0) {
      return aiAnalysis.insights.steps;
    }
    
    // Check fallback for direct analyses
    const geminiAnalysis = aiAnalysis?.fullAnalyses?.find(a => a.source === 'Gemini');
    if (geminiAnalysis && geminiAnalysis.analysis && geminiAnalysis.analysis.steps) {
      return geminiAnalysis.analysis.steps;
    }
    
    // Fallback to static data
    return REASONING_STEPS[economy]?.steps || [];
  }, [aiAnalysis, economy]);

  useEffect(() => {
    setVisibleSteps(0);
    const timeouts = steps.map((_, idx) => {
      return setTimeout(() => {
        setVisibleSteps(idx + 1);
      }, idx * 600);
    });

    return () => timeouts.forEach(t => clearTimeout(t));
  }, [steps]);

  return (
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary }}>Reasoning Chain</h3>
        <button
          onClick={onReRun}
          style={{
            padding: '6px 12px',
            background: COLORS.surface_secondary,
            border: `1px solid ${COLORS.accent_cyan}`,
            color: COLORS.accent_cyan,
            borderRadius: '4px',
            fontSize: '11px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <RefreshCw size={12} />
          Re-run
        </button>
      </div>

      {steps.map((step, idx) => (
        <div
          key={step.step}
          style={{
            opacity: idx < visibleSteps ? 1 : 0,
            animation: idx < visibleSteps ? 'fadeSlideUp 400ms ease forwards' : 'none',
            marginBottom: '16px',
            padding: '12px',
            background: COLORS.surface_secondary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: '4px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: COLORS.accent_cyan,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                color: COLORS.background,
                fontWeight: '600'
              }}
            >
              {step.step}
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: COLORS.accent_cyan }}>{step.label}</span>
          </div>
          <p style={{ fontSize: '12px', color: COLORS.text_secondary, lineHeight: '1.5', margin: 0 }}>
            {step.text}
          </p>
        </div>
      ))}
    </div>
  );
}
