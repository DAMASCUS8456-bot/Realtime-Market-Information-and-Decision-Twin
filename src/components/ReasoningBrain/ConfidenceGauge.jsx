import { useState, useEffect, useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { REASONING_STEPS } from '../../constants/data';
import { COLORS } from '../../constants';
import { useMarketData } from '../../context/MarketDataContext';

export default function ConfidenceGauge({ economy }) {
  const { aiAnalysis } = useMarketData();
  const [mounted, setMounted] = useState(false);

  const data = useMemo(() => {
    // Check if we have promoted probability data in aggregated insights
    const insights = aiAnalysis?.insights;
    if (insights && insights.probability_matrix && Object.keys(insights.probability_matrix).length > 0) {
      return {
        recession: insights.probability_matrix.recession || 0,
        softLanding: insights.probability_matrix.soft_landing || 0,
        stagflation: insights.probability_matrix.stagflation || 0,
        pattern: insights.risk_level || 'Market volatility',
        confidence: insights.sentiment ? Math.abs(insights.sentiment) : 75
      };
    }

    // Fallback for direct Gemini analysis
    const geminiAnalysis = aiAnalysis?.fullAnalyses?.find(a => a.source === 'Gemini');
    if (geminiAnalysis && geminiAnalysis.analysis && geminiAnalysis.analysis.probability_matrix) {
      const a = geminiAnalysis.analysis;
      return {
        recession: a.probability_matrix.recession || 0,
        softLanding: a.probability_matrix.soft_landing || 0,
        stagflation: a.probability_matrix.stagflation || 0,
        pattern: a.risk_level || 'Market volatility',
        confidence: a.sentiment ? Math.abs(a.sentiment) : 75
      };
    }
    return REASONING_STEPS[economy] || REASONING_STEPS.US;
  }, [aiAnalysis, economy]);

  useEffect(() => {
    setMounted(false);
    setTimeout(() => setMounted(true), 100);
  }, [data]);

  const scenarios = [
    { label: 'Recession', value: data.recession, color: COLORS.bearish },
    { label: 'Soft landing', value: data.softLanding, color: COLORS.bullish },
    { label: 'Stagflation', value: data.stagflation, color: COLORS.neutral }
  ];

  return (
    <div style={{ width: '250px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <TrendingUp size={16} color={COLORS.text_muted} />
        <h3 style={{ fontSize: '12px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase' }}>Probability Matrix</h3>
      </div>
      
      {scenarios.map((scenario, idx) => (
        <div key={scenario.label} style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: COLORS.text_secondary, marginBottom: '6px' }}>
            <span>{scenario.label}</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontWeight: '600' }}>{scenario.value}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              background: COLORS.surface_primary,
              borderRadius: '4px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: mounted ? `${scenario.value}%` : '0%',
                height: '100%',
                background: scenario.color,
                transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
                transitionDelay: `${idx * 150}ms`
              }}
            />
          </div>
        </div>
      ))}

      <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
        <button style={{ padding: '8px 16px', background: '#FEF3C7', color: '#92400E', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Hedge</button>
        <div style={{ padding: '8px 12px', background: '#1E3A5F', color: COLORS.accent_cyan, borderRadius: '4px', fontSize: '11px', fontWeight: '500' }}>Pattern: {data.pattern}</div>
        <div style={{ padding: '8px 12px', background: '#991B1B33', color: COLORS.bearish, borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>{data.confidence}% confidence</div>
      </div>
    </div>
  );
}
