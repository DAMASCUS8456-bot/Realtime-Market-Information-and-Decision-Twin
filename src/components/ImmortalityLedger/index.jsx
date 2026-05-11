import { useState, useEffect } from 'react';
import { CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { IPFS_ENTRIES } from '../../constants/data';
import { COLORS } from '../../constants';

export default function ImmortalityLedger() {
  const [entries, setEntries] = useState(IPFS_ENTRIES);
  const [expandedRow, setExpandedRow] = useState(null);
  const IPFS_API_URL = 'http://localhost:5000/api/ipfs';

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const response = await fetch(`${IPFS_API_URL}/entries`);
        const data = await response.json();
        if (data.success && data.data) {
          setEntries(data.data);
        }
      } catch (error) {
        console.log('Using fallback hardcoded entries (Python backend not available)');
        setEntries(IPFS_ENTRIES);
      }
    };

    fetchEntries();

    const interval = setInterval(() => {
      fetchEntries();
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ width: '100%' }}>
      <div style={{ marginBottom: '12px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: '600', color: COLORS.text_primary, margin: '0 0 8px 0' }}>IPFS Ledger</h2>
        <p style={{ fontSize: '11px', color: COLORS.text_secondary, margin: 0 }}>Immutable record of all predictions and data snapshots</p>
      </div>

      {entries.map((entry, idx) => (
        <div
          key={idx}
          style={{
            background: COLORS.surface_secondary,
            border: expandedRow === idx ? `1px solid ${COLORS.accent_cyan}` : `1px solid ${COLORS.border}`,
            borderRadius: '4px',
            overflow: 'hidden',
            marginBottom: '8px',
            animation: idx === 0 && entries.length > IPFS_ENTRIES.length ? 'fadeSlideUp 300ms ease' : 'none'
          }}
        >
          <div
            onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
            style={{
              padding: '12px',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: '10px', color: COLORS.text_muted }}>
                {entry.timestamp} | {entry.type}
              </div>
              <div style={{ fontSize: '11px', color: COLORS.text_secondary, marginTop: '4px' }}>{entry.preview}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {entry.verified && <CheckCircle size={14} color={COLORS.bullish} />}
              {expandedRow === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </div>

          {expandedRow === idx && (
            <div
              style={{
                padding: '12px',
                background: COLORS.surface_primary,
                borderTop: `1px solid ${COLORS.border}`,
                fontSize: '10px',
                fontFamily: 'JetBrains Mono, monospace',
                color: COLORS.text_secondary,
                maxHeight: '200px',
                overflowY: 'auto'
              }}
            >
              <div style={{ color: COLORS.accent_purple }}>cid</div>
              <div style={{ color: COLORS.text_secondary }}>"{entry.cid}"</div>
              <div style={{ color: COLORS.accent_purple, marginTop: '8px' }}>verified</div>
              <div style={{ color: COLORS.text_secondary }}>{entry.verified.toString()}</div>
              <div style={{ color: COLORS.accent_purple, marginTop: '8px' }}>type</div>
              <div style={{ color: COLORS.text_secondary }}>"{entry.type}"</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
