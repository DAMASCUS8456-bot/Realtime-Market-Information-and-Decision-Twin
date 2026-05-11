import { useState } from 'react';
import { Play } from 'lucide-react';
import { SHOCKS } from '../../constants/data';
import { COLORS } from '../../constants';
import StressShockSelector from './StressShockSelector';
import IntensitySlider from './IntensitySlider';
import CascadeChart from './CascadeChart';

export default function StressSimulator() {
  const [selectedShock, setSelectedShock] = useState(null);
  const [intensity, setIntensity] = useState(75);
  const [animating, setAnimating] = useState(false);

  const handleRunSimulation = () => {
    setAnimating(false);
    setTimeout(() => setAnimating(true), 50);
  };

  const shock = SHOCKS.find(s => s.id === selectedShock);

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      <div style={{ width: '250px' }}>
        <StressShockSelector selectedShock={selectedShock} setSelectedShock={setSelectedShock} setIntensity={setIntensity} />
        <IntensitySlider intensity={intensity} setIntensity={setIntensity} />

        <button
          onClick={handleRunSimulation}
          disabled={!selectedShock}
          style={{
            width: '100%',
            padding: '10px',
            background: selectedShock ? COLORS.accent_cyan : COLORS.border,
            color: selectedShock ? COLORS.background : COLORS.text_muted,
            border: 'none',
            borderRadius: '4px',
            fontWeight: '600',
            cursor: selectedShock ? 'pointer' : 'not-allowed',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            transition: 'all 200ms ease'
          }}
        >
          <Play size={14} />
          Run Simulation
        </button>
      </div>

      {shock && <CascadeChart shock={shock} intensity={intensity} animating={animating} />}
    </div>
  );
}
