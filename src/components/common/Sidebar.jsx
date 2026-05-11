import { Globe, Cpu, TrendingUp, Zap, Share2, Database, CheckCircle } from 'lucide-react';
import { COLORS } from '../../constants';

export default function Sidebar({ activeModule, setActiveModule }) {
  const navItems = [
    { label: 'Global Overview', icon: <Globe size={16} /> },
    { label: 'Reasoning Brain', icon: <Cpu size={16} /> },
    { label: 'Prediction Engine', icon: <TrendingUp size={16} /> },
    { label: 'Stress Simulator', icon: <Zap size={16} /> },
    { label: 'Contagion Map', icon: <Share2 size={16} /> },
    { label: 'Immortality Ledger', icon: <Database size={16} /> },
    { label: 'Accuracy Scorecard', icon: <CheckCircle size={16} /> }
  ];

  return (
    <div
      style={{
        width: '240px',
        background: COLORS.surface_primary,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        padding: '0',
        overflowY: 'hidden'
      }}
    >
      <div style={{ padding: '24px 20px', borderBottom: `1px solid ${COLORS.border}` }}>
        <h1 style={{ fontSize: '18px', fontWeight: '800', color: COLORS.text_primary, margin: 0, letterSpacing: '0.02em' }}>RMIDT</h1>
        <div style={{ fontSize: '11px', color: COLORS.text_muted, marginTop: '4px' }}>Decision Twin · v1.0</div>
      </div>

      <div style={{ flex: 1, padding: '16px 0', overflowY: 'auto' }}>
        {navItems.map(item => (
          <button
            key={item.label}
            onClick={() => setActiveModule(item.label)}
            style={{
              width: '100%',
              padding: '12px 20px',
              textAlign: 'left',
              background: activeModule === item.label ? '#1E3A5F' : 'transparent',
              color: activeModule === item.label ? COLORS.accent_cyan : COLORS.text_secondary,
              border: 'none',
              borderLeft: activeModule === item.label ? `3px solid ${COLORS.accent_cyan}` : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: activeModule === item.label ? '600' : '500',
              transition: 'all 200ms ease',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '20px', borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS.bullish, animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: '11px', color: COLORS.text_secondary }}>Live · 15 min refresh</span>
        </div>
        <div style={{ fontSize: '11px', color: COLORS.text_muted }}>IPFS: Connected</div>
      </div>
    </div>
  );
}
