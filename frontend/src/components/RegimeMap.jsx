import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import { geoCentroid, geoArea } from "d3-geo";
import { REGIME_COLORS, COLORS } from '../constants';
import HudOverlay from './HudOverlay';

// High-resolution complete GeoJSON with ISO3166-1-Alpha-3
const geoUrl = "https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson";

// Helper to lighten/darken hex colors for visual depth without gradients
const adjustColor = (color, amount) => {
  if (!color) return '#1A2530';
  return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
};

export default React.memo(function RegimeMap() {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState({ lon: 0, lat: 0 });
  const [countryDataMap, setCountryDataMap] = useState({});
  const [selectedCountry, setSelectedCountry] = useState('USA');
  const [regimeCounts, setRegimeCounts] = useState({});
  
  // Dragging state (kept minimal to avoid unnecessary renders on hover)
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef(null);
  
  // Ref for the DOM Tooltip to bypass React re-renders entirely on mouse move
  const tooltipRef = useRef(null);

  // Pre-fetch all regime classifications on mount
  useEffect(() => {
    let active = true;
    const fetchRegimes = async () => {
      try {
        const [gdpRes, infRes, unempRes] = await Promise.all([
          fetch('https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=400&mrnev=1'),
          fetch('https://api.worldbank.org/v2/country/all/indicator/FP.CPI.TOTL.ZG?format=json&per_page=400&mrnev=1'),
          fetch('https://api.worldbank.org/v2/country/all/indicator/SL.UEM.TOTL.ZS?format=json&per_page=400&mrnev=1')
        ]);
        
        const gdpData = await gdpRes.json();
        const infData = await infRes.json();
        const unempData = await unempRes.json();

        if (!active) return;
        
        const metrics = {};
        const processData = (data, key) => {
          if (data && data[1]) {
            data[1].forEach(item => {
              const iso = item.countryiso3code;
              if (iso) {
                if (!metrics[iso]) metrics[iso] = { name: item.country.value };
                metrics[iso][key] = item.value;
              }
            });
          }
        };

        processData(gdpData, 'gdp');
        processData(infData, 'inflation');
        processData(unempData, 'unemployment');

        const regimes = {};
        const counts = { expansion: 0, peak: 0, contraction: 0, crisis: 0, recovery: 0 };
        
        Object.keys(metrics).forEach(iso => {
           const { gdp, inflation, unemployment, name } = metrics[iso];
           let regime = null;
           
           if (typeof gdp === 'number') {
             if (gdp < 0) regime = 'crisis';
             else if (gdp < 2 && inflation > 2) regime = 'contraction';
             else if (gdp > 2 && inflation > 4) regime = 'peak';
             else if (gdp > 2 && inflation < 4 && (unemployment < 6 || unemployment === null)) regime = 'expansion';
             else regime = 'recovery';
             
             if (regime) counts[regime]++;
           }
           
           regimes[iso] = { regime, name, gdp, inflation, unemployment };
        });
        
        setCountryDataMap(regimes);
        setRegimeCounts(counts);
        
        // Ensure USA selection has its regime available instantly
        if (regimes['USA'] && window.onCountrySelect) {
           window.onCountrySelect({ iso3: 'USA', name: 'United States of America', regime: regimes['USA'].regime }, false);
        }
      } catch (err) {
        console.error("Failed to load map regimes", err);
      }
    };
    fetchRegimes();
    
    return () => { active = false; };
  }, []);

  const handleZoomIn = useCallback(() => setZoom(z => Math.min(z * 1.5, 5)), []);
  const handleZoomOut = useCallback(() => setZoom(z => Math.max(z / 1.5, 1)), []);

  const handleMouseDown = useCallback((e) => {
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY, lon: rotation.lon, lat: rotation.lat };
    if (tooltipRef.current) tooltipRef.current.style.display = 'none';
  }, [rotation]);

  const handleMouseMoveMap = useCallback((e) => {
    if (isDraggingRef.current && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      
      const degX = (dx * 360) / (1200 * zoom);
      const degY = (dy * 180) / (600 * zoom);
      
      // Use requestAnimationFrame throttle natively by reacting to state but avoiding expensive renders
      setRotation({
        lon: dragStartRef.current.lon + degX,
        lat: Math.max(-60, Math.min(60, dragStartRef.current.lat + degY))
      });
    } else if (tooltipRef.current && tooltipRef.current.style.display === 'block') {
      // DOM manipulation for tooltip position: Zero lag
      tooltipRef.current.style.left = `${e.clientX + 15}px`;
      tooltipRef.current.style.top = `${e.clientY + 15}px`;
    }
  }, [zoom]);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  const handleWheel = useCallback((e) => {
    if (e.deltaY < 0) {
      setZoom(z => Math.min(z * 1.1, 5));
    } else {
      setZoom(z => Math.max(z / 1.1, 1));
    }
  }, []);

  const handleMouseEnterGeo = useCallback((geo, e) => {
    if (isDraggingRef.current) return;
    const iso3 = geo.properties['ISO3166-1-Alpha-3'];
    const data = countryDataMap[iso3];
    
    if (data && data.regime) {
      // 15% lighter fill on hover
      e.currentTarget.setAttribute('fill', adjustColor(REGIME_COLORS[data.regime], 25));
      
      if (tooltipRef.current) {
        tooltipRef.current.style.display = 'block';
        tooltipRef.current.style.left = `${e.clientX + 15}px`;
        tooltipRef.current.style.top = `${e.clientY + 15}px`;
        
        document.getElementById('tt-name').innerText = geo.properties.name.toUpperCase();
        document.getElementById('tt-regime').innerText = data.regime.toUpperCase();
        document.getElementById('tt-gdp').innerText = typeof data.gdp === 'number' ? data.gdp.toFixed(2) + '%' : 'N/A';
        document.getElementById('tt-inf').innerText = typeof data.inflation === 'number' ? data.inflation.toFixed(2) + '%' : 'N/A';
        document.getElementById('tt-unemp').innerText = typeof data.unemployment === 'number' ? data.unemployment.toFixed(2) + '%' : 'N/A';
      }
    }
  }, [countryDataMap]);

  const handleMouseLeaveGeo = useCallback((geo, e) => {
    if (tooltipRef.current) {
      tooltipRef.current.style.display = 'none';
    }
    const iso3 = geo.properties['ISO3166-1-Alpha-3'];
    const data = countryDataMap[iso3];
    const isSelected = selectedCountry === iso3;
    
    if (data && data.regime) {
       // Reset to base colors
       const baseColor = REGIME_COLORS[data.regime];
       e.currentTarget.setAttribute('fill', isSelected ? adjustColor(baseColor, 40) : baseColor);
    }
  }, [countryDataMap, selectedCountry]);

  const handleCountryClick = useCallback((geo) => {
    const iso3 = geo.properties['ISO3166-1-Alpha-3'];
    if (iso3) {
      const data = countryDataMap[iso3];
      const newSelection = selectedCountry === iso3 ? null : iso3;
      setSelectedCountry(newSelection);
      if (window.onCountrySelect) {
        window.onCountrySelect({ iso3, name: geo.properties.name, regime: data?.regime }, newSelection === null);
      }
    }
  }, [selectedCountry, countryDataMap]);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '600px',
      background: '#020A1A', // Deep dark navy ocean
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #00E5FF'
    }}>
      {/* Grid Background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(0, 229, 255, 0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 229, 255, 0.05) 1px, transparent 1px)
        `,
        backgroundSize: '30px 30px',
        opacity: 0.3
      }} />

      <HudOverlay />

      <div 
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, zIndex: 2, cursor: isDraggingRef.current ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMoveMap}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <ComposableMap 
          projection="geoEquirectangular" 
          projectionConfig={{ scale: 191 * zoom, rotate: [rotation.lon, 0, 0], center: [0, rotation.lat] }} 
          width={1200} 
          height={600}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) => {
              const filteredGeographies = geographies.filter(geo => geo.properties.name !== "Antarctica");
              return (
              <>
                {filteredGeographies.map((geo) => {
                  const iso3 = geo.properties['ISO3166-1-Alpha-3'];
                  const data = countryDataMap[iso3];
                  
                  const hasRegime = !!data && !!data.regime;
                  const isSelected = selectedCountry === iso3;
                  const regime = hasRegime ? data.regime : null;
                  const baseColor = hasRegime ? REGIME_COLORS[regime] : "#1A2530";
                  
                  const fillColor = isSelected ? adjustColor(baseColor, 40) : baseColor;
                  // Stroke is a darker shade of the regime color
                  const strokeColor = hasRegime ? adjustColor(baseColor, -40) : "#0D141C";
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={(e) => handleMouseEnterGeo(geo, e)}
                      onMouseLeave={(e) => handleMouseLeaveGeo(geo, e)}
                      onClick={() => handleCountryClick(geo)}
                      fill={fillColor}
                      stroke={isSelected ? "#00E5FF" : strokeColor}
                      strokeWidth={(isSelected ? 1.5 : 0.5) / zoom}
                      style={{
                        default: { outline: "none" },
                        hover: { outline: "none" },
                        pressed: { outline: "none" }
                      }}
                    />
                  );
                })}
                {filteredGeographies.map((geo) => {
                  const iso3 = geo.properties['ISO3166-1-Alpha-3'];
                  const data = countryDataMap[iso3];
                  if (!data || !data.regime) return null;
                  
                  const area = geoArea(geo); 
                  if (area < 0.0005 && zoom < 2.5) return null;
                  
                  const centroid = geoCentroid(geo);
                  let fontSize = Math.min(11, Math.max(4, area * 40 * zoom + 3));
                  if (fontSize < 5) return null;

                  return (
                    <Marker key={`${geo.rsmKey}-marker`} coordinates={centroid}>
                      <text 
                        y="3" 
                        fontSize={fontSize} 
                        textAnchor="middle" 
                        fill="#FFFFFF" 
                        style={{ 
                          pointerEvents: "none", 
                          textShadow: '1px 1px 2px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.8)', 
                          fontWeight: '600', 
                          fontFamily: 'Inter, system-ui, sans-serif' 
                        }}
                      >
                        {geo.properties.name.toUpperCase()}
                      </text>
                    </Marker>
                  );
                })}
              </>
              );
            }}
          </Geographies>
        </ComposableMap>
      </div>

      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <rect width="100%" height="2" fill="rgba(0, 229, 255, 0.2)">
          <animate attributeName="y" from="0" to="100%" dur="4s" repeatCount="indefinite" />
        </rect>
      </svg>

      {/* Legend inside map (Bottom Left) */}
      <div style={{
        position: 'absolute',
        left: '20px',
        bottom: '20px',
        zIndex: 10,
        background: 'rgba(2, 6, 23, 0.75)',
        backdropFilter: 'blur(4px)',
        border: `1px solid ${COLORS.border}`,
        borderRadius: '8px',
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {Object.entries(REGIME_COLORS).map(([regime, color]) => (
          <div key={regime} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
            <span style={{ fontSize: '11px', color: COLORS.text_secondary, textTransform: 'capitalize', fontWeight: '500' }}>
              {regime} <span style={{ opacity: 0.6 }}>({regimeCounts[regime] || 0})</span>
            </span>
          </div>
        ))}
      </div>

      {/* Zoom Controls */}
      <div style={{ position: 'absolute', right: '20px', bottom: '20px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button 
          onClick={handleZoomIn} 
          style={{ width: '32px', height: '32px', background: 'rgba(5, 10, 20, 0.8)', border: '1px solid #00E5FF', color: '#00E5FF', borderRadius: '4px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', outline: 'none', padding: 0 }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(0, 229, 255, 0.2)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(5, 10, 20, 0.8)'}
        >+</button>
        <button 
          onClick={handleZoomOut} 
          style={{ width: '32px', height: '32px', background: 'rgba(5, 10, 20, 0.8)', border: '1px solid #00E5FF', color: '#00E5FF', borderRadius: '4px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', outline: 'none', padding: 0 }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(0, 229, 255, 0.2)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(5, 10, 20, 0.8)'}
        >-</button>
      </div>

      {/* Fixed DOM Ref Tooltip (Bypasses React renders on mouse move) */}
      <div
        ref={tooltipRef}
        style={{
          position: 'fixed',
          display: 'none',
          background: 'rgba(2, 6, 23, 0.95)',
          border: '1px solid #00E5FF',
          borderRadius: '4px',
          padding: '12px',
          fontSize: '12px',
          color: '#00E5FF',
          fontFamily: 'JetBrains Mono, monospace',
          zIndex: 1000,
          boxShadow: '0 0 20px rgba(0, 229, 255, 0.2)',
          pointerEvents: 'none'
        }}
      >
        <div id="tt-name" style={{ fontWeight: 'bold', borderBottom: '1px solid #00E5FF', paddingBottom: '4px', marginBottom: '8px' }}>
          COUNTRY
        </div>
        <div>REGIME: <span id="tt-regime"></span></div>
        <div>GDP: <span id="tt-gdp"></span></div>
        <div>INFLATION: <span id="tt-inf"></span></div>
        <div>UNEMPLOYMENT: <span id="tt-unemp"></span></div>
      </div>
    </div>
  );
});
