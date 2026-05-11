import { useState, useEffect } from 'react';
import { TICKER_ITEMS } from './constants/data';
import { COLORS } from './constants';

// Common Components
import TickerBar from './components/common/TickerBar';
import Sidebar from './components/common/Sidebar';

// Module Components
import GlobalOverview from './components/GlobalOverview';
import ReasoningBrain from './components/ReasoningBrain';
import PredictionEngine from './components/PredictionEngine';
import StressSimulator from './components/StressSimulator';
import ContagionMap from './components/ContagionMap';
import ImmortalityLedger from './components/ImmortalityLedger';
import AccuracyScorecard from './components/AccuracyScorecard';

export default function App() {
  const [activeModule, setActiveModule] = useState('Global Overview');
  const [glimmering, setGlimmering] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlimmering(true);
      setTimeout(() => setGlimmering(false), 400);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const moduleMap = {
    'Global Overview': <GlobalOverview />,
    'Reasoning Brain': <ReasoningBrain />,
    'Prediction Engine': <PredictionEngine />,
    'Stress Simulator': <StressSimulator />,
    'Contagion Map': <ContagionMap />,
    'Immortality Ledger': <ImmortalityLedger />,
    'Accuracy Scorecard': <AccuracyScorecard />
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: COLORS.background, color: COLORS.text_primary, fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' }}>
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
        @keyframes glimmer {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <TickerBar glimmering={glimmering} />

      <div style={{ display: 'flex', height: 'calc(100vh - 32px)', overflow: 'hidden' }}>
        <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />

        <div
          style={{
            flex: 1,
            background: COLORS.background,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '20px'
          }}
        >
          <div style={{ maxWidth: '100%' }}>
            {moduleMap[activeModule]}
          </div>
        </div>
      </div>
    </div>
  );
}