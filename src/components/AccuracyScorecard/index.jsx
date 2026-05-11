import { BACKTEST_EVENTS } from '../../constants/data';
import { COLORS } from '../../constants';
import BacktestRow from './BacktestRow';
import LiveMetrics from './LiveMetrics';

export default function AccuracyScorecard() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      <div>
        <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary, marginBottom: '12px' }}>Backtest Events</h3>
        {BACKTEST_EVENTS.map((event, idx) => (
          <BacktestRow key={idx} event={event} />
        ))}
      </div>

      <LiveMetrics />
    </div>
  );
}
