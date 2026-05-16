import React, { useState, useEffect } from 'react';
import { Globe, RefreshCw, ArrowLeft, Clock, Shield, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { COLORS, REGIME_COLORS } from '../constants';
import { fetchLiveIndicators, getCountryTier } from '../api/liveDataService';
import RegimeMap from './RegimeMap';
import MarketMonitorGrid from './MarketMonitorGrid';

// ── Tier badge colors ─────────────────────────────────────
const TIER_BADGE = {
  A: { bg: '#10B98120', color: '#10B981', label: 'LIVE', icon: '●' },
  B: { bg: '#F59E0B20', color: '#F59E0B', label: 'PARTIAL', icon: '◐' },
  C: { bg: '#EF444420', color: '#EF4444', label: 'HISTORICAL', icon: '○' },
};

function TierBadge({ tier }) {
  const t = TIER_BADGE[tier] || TIER_BADGE.C;
  return (
    <span style={{
      fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
      background: t.bg, color: t.color, letterSpacing: '0.06em',
      display: 'inline-flex', alignItems: 'center', gap: 4,
    }}>
      {t.icon} {t.label}
    </span>
  );
}

// ── Live Indicator Card ───────────────────────────────────
function LiveIndicatorCard({ ind }) {
  const [showHistory, setShowHistory] = useState(false);
  const isLive = ind.tier === 'live';
  const isHistorical = ind.tier === 'historical';
  const isUnavailable = ind.value == null;

  const valueColor = isUnavailable ? COLORS.text_muted
    : isLive ? COLORS.text_primary
    : '#F59E0B';

  return (
    <div style={{
      background: COLORS.surface_secondary,
      border: `1px solid ${isLive ? COLORS.accent_cyan + '30' : COLORS.border}`,
      borderRadius: 10, padding: 16, position: 'relative', overflow: 'hidden',
    }}>
      {/* Live glow bar */}
      {isLive && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${COLORS.accent_cyan}, transparent)` }} />}
      {/* Staleness warning bar */}
      {ind.isStale && !isUnavailable && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#F59E0B' }} />}

      {/* Header: label + tier badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 10, color: COLORS.text_muted, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>
          {ind.label}
        </span>
        <span style={{
          fontSize: 8, fontWeight: 700, padding: '1px 6px', borderRadius: 4,
          background: isLive ? '#10B98118' : isHistorical ? '#F59E0B18' : '#EF444418',
          color: isLive ? '#10B981' : isHistorical ? '#F59E0B' : '#EF4444',
        }}>
          {isLive ? 'LIVE' : isHistorical ? 'ANNUAL' : 'N/A'}
        </span>
      </div>

      {/* Main value */}
      <div style={{ fontSize: isUnavailable ? 14 : 26, fontWeight: 800, color: valueColor, fontFamily: isUnavailable ? 'inherit' : 'JetBrains Mono, monospace', marginBottom: 6 }}>
        {isUnavailable ? 'Unavailable' : ind.formatted}
      </div>

      {/* Metadata line: source · reference period · freshness */}
      {!isUnavailable && (
        <div style={{ fontSize: 9, color: COLORS.text_muted, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Shield size={9} /> {ind.source}
            </span>
            <span>·</span>
            <span>{ind.referencePeriod}</span>
            {ind.releasedAgo && (
              <>
                <span>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Clock size={9} /> {ind.releasedAgo}
                </span>
              </>
            )}
          </div>
          {/* Staleness warning */}
          {ind.isStale && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#F59E0B', marginTop: 4, fontSize: 9 }}>
              <AlertTriangle size={10} /> Data may be stale — exceeds normal release interval
            </div>
          )}
        </div>
      )}

      {/* Historical context mini-chart (collapsed) */}
      {ind.history?.length > 1 && (
        <div style={{ marginTop: 10, borderTop: `1px solid ${COLORS.border}`, paddingTop: 8 }}>
          <button onClick={() => setShowHistory(!showHistory)} style={{
            background: 'none', border: 'none', color: COLORS.text_muted, fontSize: 9, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 4, padding: 0,
          }}>
            {showHistory ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
            Historical ({ind.history.length}yr trend)
          </button>
          {showHistory && (
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              {ind.history.map((h, i) => (
                <div key={i} style={{ fontSize: 9, color: COLORS.text_muted, fontFamily: 'JetBrains Mono', background: COLORS.surface_primary, padding: '2px 6px', borderRadius: 4 }}>
                  {h.date}: {h.value?.toFixed(2)}%
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════
export default React.memo(function GlobalOverview() {
  const [selectedCountryIso, setSelectedCountryIso] = useState('USA');
  const [selectedCountryName, setSelectedCountryName] = useState('United States of America');
  const [selectedCountryRegime, setSelectedCountryRegime] = useState(null);
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({});
  const [lastFetched, setLastFetched] = useState(null);

  useEffect(() => {
    let active = true;
    if (!selectedCountryIso) { setLiveData(null); return; }

    setLoading(true);
    setError(null);
    setProgress({});

    fetchLiveIndicators(selectedCountryName || selectedCountryIso, selectedCountryIso, ({ indicator, status }) => {
      if (active) setProgress(p => ({ ...p, [indicator]: status }));
    })
      .then(data => {
        if (!active) return;
        setLiveData(data);
        setLastFetched(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [selectedCountryIso, selectedCountryName]);

  // Map click handler
  useEffect(() => {
    window.onCountrySelect = (data, isReset) => {
      if (isReset) {
        setSelectedCountryIso(null);
        setSelectedCountryName(null);
        setSelectedCountryRegime(null);
      } else {
        if (data.iso3 !== selectedCountryIso) {
          setSelectedCountryIso(data.iso3);
          setSelectedCountryName(data.name);
          setSelectedCountryRegime(data.regime);
        }
      }
    };
    return () => delete window.onCountrySelect;
  }, [selectedCountryIso]);

  const tier = selectedCountryIso ? getCountryTier(selectedCountryIso) : null;

  return (
    <div style={{ height: '100%' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={16} color={COLORS.text_muted} />
          <h2 style={{ fontSize: 13, fontWeight: 600, color: COLORS.text_secondary, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            {selectedCountryName ? `Economic Profile: ${selectedCountryName}` : 'Economic Regime Map'}
          </h2>
          {tier && <TierBadge tier={tier} />}
          {selectedCountryIso && (
            <button
              onClick={() => { setSelectedCountryIso(null); setSelectedCountryName(null); setSelectedCountryRegime(null); }}
              style={{ background: 'none', border: 'none', color: COLORS.accent_cyan, fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginLeft: 12 }}
            >
              <ArrowLeft size={12} /> Back to Global
            </button>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {lastFetched && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: COLORS.text_muted }}>
              <Clock size={10} /> {lastFetched}
            </div>
          )}
          <button
            onClick={() => { setLiveData(null); setLoading(true); fetchLiveIndicators(selectedCountryName, selectedCountryIso).then(d => { setLiveData(d); setLoading(false); }); }}
            disabled={loading || !selectedCountryIso}
            style={{
              display: 'flex', alignItems: 'center', gap: 4, background: '#1E3A5F', padding: '4px 10px', borderRadius: 20,
              border: 'none', color: COLORS.accent_cyan, fontSize: 11, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1,
            }}
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {/* ── Map ── */}
      <div style={{ background: COLORS.surface_secondary, borderRadius: 12, padding: 20, border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
        <RegimeMap />
      </div>

      {/* ── Tier Classification Banner ── */}
      {liveData && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 8, marginBottom: 16,
          background: tier === 'A' ? '#10B98108' : tier === 'B' ? '#F59E0B08' : '#EF444408',
          border: `1px solid ${tier === 'A' ? '#10B98120' : tier === 'B' ? '#F59E0B20' : '#EF444420'}`,
        }}>
          <TierBadge tier={tier} />
          <span style={{ fontSize: 11, color: COLORS.text_secondary }}>
            {liveData.tierLabel} — {liveData.indicators.filter(i => i.tier === 'live').length} live indicators,{' '}
            {liveData.indicators.filter(i => i.tier === 'historical').length} historical,{' '}
            {liveData.indicators.filter(i => i.value == null).length} unavailable
          </span>
        </div>
      )}

      {/* ── Loading State ── */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ background: COLORS.surface_secondary, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16 }}>
              <div style={{ width: '40%', height: 10, borderRadius: 4, backgroundImage: 'linear-gradient(90deg, #1E293B 25%, #334155 50%, #1E293B 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite linear', marginBottom: 12 }} />
              <div style={{ width: '60%', height: 28, borderRadius: 4, backgroundImage: 'linear-gradient(90deg, #1E293B 25%, #334155 50%, #1E293B 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite linear' }} />
            </div>
          ))}
        </div>
      )}

      {/* ── Error State ── */}
      {error && (
        <div style={{ background: '#EF444410', border: '1px solid #EF444430', borderRadius: 8, padding: 16, marginBottom: 24, color: COLORS.bearish, fontSize: 12 }}>
          <AlertTriangle size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          {error}
        </div>
      )}

      {/* ── Live Indicator Cards ── */}
      {liveData && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(liveData.indicators.length, 4)}, 1fr)`, gap: 16, marginBottom: 24 }}>
          {liveData.indicators.map((ind, idx) => (
            <LiveIndicatorCard key={idx} ind={ind} />
          ))}
        </div>
      )}

      {/* ── Market Monitor Grid ── */}
      <MarketMonitorGrid selectedCountry={selectedCountryName} selectedCountryIso={selectedCountryIso} />
    </div>
  );
});
