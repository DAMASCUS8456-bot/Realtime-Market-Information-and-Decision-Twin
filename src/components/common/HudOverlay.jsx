import { Zap } from 'lucide-react';
import { COLORS } from '../../constants';

export default function HudOverlay() {
  return (
    <>
      <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: '#00E5FF', fontSize: '10px', fontFamily: 'JetBrains Mono', opacity: 0.7, pointerEvents: 'none' }}>
        <div>01:18:24.779</div>
        <div style={{ marginTop: '8px' }}>00:58:43.031</div>
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Zap size={10} />
          X = 5248.325
        </div>
      </div>

      <div style={{ position: 'absolute', right: '20px', top: '20%', color: '#00E5FF', fontSize: '10px', fontFamily: 'JetBrains Mono', opacity: 0.7, textAlign: 'right', pointerEvents: 'none' }}>
        <div>SYSTEM STATUS: ACTIVE</div>
        <div style={{ color: COLORS.bullish }}>// FEED_SECURE</div>
      </div>
    </>
  );
}
