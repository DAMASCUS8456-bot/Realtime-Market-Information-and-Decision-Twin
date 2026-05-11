import { Share2 } from 'lucide-react';
import { COLORS } from '../../constants';
import ContagionGraph from './ContagionGraph';

export default function ContagionMap() {
  return (
    <div style={{ background: COLORS.surface_secondary, borderRadius: '12px', padding: '24px', border: `1px solid ${COLORS.border}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Share2 size={16} color={COLORS.text_muted} />
          <h2 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_secondary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Economic Infection Pathways · Trade & Debt Exposure</h2>
        </div>
      </div>

      <div style={{ position: 'relative', background: COLORS.background, borderRadius: '8px', padding: '40px', border: `1px solid ${COLORS.border}`, minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <Share2 size={48} color={COLORS.text_muted} style={{ opacity: 0.2, marginBottom: '16px' }} />
        <div style={{ textAlign: 'center', color: COLORS.text_muted, fontSize: '12px' }}>
          Network graph · nodes = economies · edges = trade/debt exposure
          <br />
          Click economy → show transmission speed, severity, historical analog (2008 / 1997 / 2020)
        </div>
        <ContagionGraph />
      </div>

      <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        <button style={{ padding: '6px 12px', background: '#1E3A5F', color: COLORS.accent_cyan, border: 'none', borderRadius: '20px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Overlay: Trade linkage</button>
        <button style={{ padding: '6px 12px', background: '#FEF3C7', color: '#92400E', border: 'none', borderRadius: '20px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Overlay: Debt exposure</button>
        <button style={{ padding: '6px 12px', background: '#FEE2E2', color: '#991B1B', border: 'none', borderRadius: '20px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Analog: 2008 crisis</button>
        <button style={{ padding: '6px 12px', background: '#FEF3C7', color: '#92400E', border: 'none', borderRadius: '20px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Analog: 1997 Asia</button>
        <button style={{ padding: '6px 12px', background: '#1E3A5F', color: COLORS.accent_cyan, border: 'none', borderRadius: '20px', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>Analog: 2020 COVID</button>
      </div>
    </div>
  );
}
