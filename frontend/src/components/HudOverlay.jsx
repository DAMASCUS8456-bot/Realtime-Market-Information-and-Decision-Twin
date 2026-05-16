import { Zap } from 'lucide-react';
import { COLORS } from '../constants';

export default function HudOverlay() {
  return (
    <>

      <div style={{ position: 'absolute', right: '20px', top: '20%', color: '#00E5FF', fontSize: '10px', fontFamily: 'JetBrains Mono', opacity: 0.7, textAlign: 'right', pointerEvents: 'none' }}>
        <div>SYSTEM STATUS: ACTIVE</div>
        <div style={{ color: COLORS.bullish }}>// FEED_SECURE</div>
      </div>
    </>
  );
}
