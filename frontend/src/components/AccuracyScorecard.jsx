import { COLORS } from '../constants';
import BacktestRow from './BacktestRow';
import LiveMetrics from './LiveMetrics';

/**
 * AccuracyScorecard
 * Backtest events are historical validation records — these are static by nature
 * (they record past events that don't change). LiveMetrics is dynamic.
 */
const BACKTEST_EVENTS = [
  { name: '2008 Financial Crisis', value: '75%', status: 'Pass', meta: '55% min / 65% goal' },
  { name: 'COVID Crash 2020', value: 'Pass', status: 'Pass', meta: '<30d' },
  { name: 'Pakistan IMF 2023', value: 'Direction correct', status: 'Pass', meta: '' },
  { name: 'SVB Collapse 2023', value: 'Within 2 weeks', status: 'Pass', meta: '' },
  { name: 'Turkish Lira 2021', value: 'Direction correct', status: 'Pass', meta: '' },
];

export default function AccuracyScorecard() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      <div>
        <h3 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary, marginBottom: '12px' }}>Backtest Events</h3>
        <div style={{ fontSize: 9, color: COLORS.text_muted, marginBottom: 12 }}>Historical validation records — these are fixed past events, not live data.</div>
        {BACKTEST_EVENTS.map((event, idx) => (
          <BacktestRow key={idx} event={event} />
        ))}
      </div>
      <LiveMetrics />
    </div>
  );
}
