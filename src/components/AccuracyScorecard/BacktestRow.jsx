import { CheckCircle } from 'lucide-react';
import { COLORS } from '../../constants';

export default function BacktestRow({ event }) {
  const getStatusStyle = (val) => {
    if (val === 'Pass' || val === '75%') return { bg: '#D1FAE5', text: '#065F46', border: '#059669' };
    if (val.includes('Direction correct')) return { bg: '#D1FAE5', text: '#065F46', border: '#059669' };
    if (val.includes('Within 2 weeks')) return { bg: '#DBEAFE', text: '#1E40AF', border: '#2563EB' };
    return { bg: '#FEF3C7', text: '#92400E', border: '#D97706' };
  };

  const style = getStatusStyle(event.value);

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: `1px solid ${COLORS.border}` }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary }}>{event.name}</span>
        {event.meta && <span style={{ fontSize: '10px', color: COLORS.text_muted, marginTop: '2px' }}>{event.meta}</span>}
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {event.meta && event.meta.includes('min') && (
          <div style={{ display: 'flex', gap: '4px' }}>
            <span style={{ fontSize: '10px', padding: '2px 6px', background: '#FEF3C7', color: '#92400E', borderRadius: '4px' }}>55% min</span>
            <span style={{ fontSize: '10px', padding: '2px 6px', background: '#D1FAE5', color: '#065F46', borderRadius: '4px' }}>65% goal</span>
          </div>
        )}
        <div style={{ 
          fontSize: '11px', 
          padding: '4px 10px', 
          background: style.bg, 
          color: style.text, 
          borderRadius: '4px', 
          fontWeight: '600', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '4px',
          border: `1px solid ${style.border}33`
        }}>
          {event.value} {event.status === 'Pass' && <CheckCircle size={10} />}
        </div>
      </div>
    </div>
  );
}
