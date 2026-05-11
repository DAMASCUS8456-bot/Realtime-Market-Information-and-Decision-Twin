import { useState } from 'react';
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import { geoCentroid } from "d3-geo";
import { REGIME_COLORS, COLORS } from '../../constants';
import HudOverlay from '../common/HudOverlay';

// TopoJSON for high-detail world map
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export default function RegimeMap() {
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState({ lon: 0, lat: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);

  const handleZoomIn = () => setZoom(z => Math.min(z * 1.5, 5));
  const handleZoomOut = () => setZoom(z => Math.max(z / 1.5, 1));

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setHoveredCountry(null);
    setDragStart({ x: e.clientX, y: e.clientY, lon: rotation.lon, lat: rotation.lat });
  };

  const handleMouseMoveMap = (e) => {
    if (!isDragging || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    
    const degX = (dx * 360) / (1200 * zoom);
    const degY = (dy * 180) / (600 * zoom);
    
    setRotation({
      lon: dragStart.lon + degX,
      lat: Math.max(-60, Math.min(60, dragStart.lat + degY))
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    if (e.deltaY < 0) {
      setZoom(z => Math.min(z * 1.1, 5));
    } else {
      setZoom(z => Math.max(z / 1.1, 1));
    }
  };

  const countryData = {
    'United States of America': { id: 'us', regime: 'peak', name: 'USA', pmi: 52.1, gdpDelta: 1.3, yieldCurve: 'inverted' },
    'Germany': { id: 'de', regime: 'contraction', name: 'Germany', pmi: 49.8, gdpDelta: -0.2, yieldCurve: 'normal' },
    'France': { id: 'fr', regime: 'contraction', name: 'France', pmi: 49.8, gdpDelta: -0.2, yieldCurve: 'normal' },
    'United Kingdom': { id: 'uk', regime: 'contraction', name: 'UK', pmi: 49.8, gdpDelta: -0.2, yieldCurve: 'normal' },
    'China': { id: 'cn', regime: 'contraction', name: 'China', pmi: 48.2, gdpDelta: -0.8, yieldCurve: 'steep' },
    'Japan': { id: 'jp', regime: 'expansion', name: 'Japan', pmi: 51.3, gdpDelta: 0.5, yieldCurve: 'flat' },
    'India': { id: 'in', regime: 'expansion', name: 'India', pmi: 54.2, gdpDelta: 2.1, yieldCurve: 'steep' },
    'Pakistan': { id: 'pk', regime: 'crisis', name: 'Pakistan', pmi: 46.8, gdpDelta: -1.5, yieldCurve: 'inverted' },
    'Brazil': { id: 'br', regime: 'recovery', name: 'Brazil', pmi: 50.9, gdpDelta: 0.8, yieldCurve: 'normal' }
  };

  const [selectedCountry, setSelectedCountry] = useState(null);

  const handleMouseEnter = (geo, e) => {
    if (isDragging) return;
    const countryName = geo.properties.name;
    if (countryData[countryName]) {
      setHoveredCountry(countryData[countryName]);
      setTooltipPos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleCountryClick = (geo) => {
    const countryName = geo.properties.name;
    if (countryData[countryName]) {
      const newSelection = selectedCountry === countryName ? null : countryName;
      setSelectedCountry(newSelection);
      if (window.onCountrySelect) {
        window.onCountrySelect(countryData[countryName], newSelection === null);
      }
    }
  };

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '600px',
      background: '#020617',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #00E5FF'
    }}>
      {/* Grid Background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(0, 229, 255, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 229, 255, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '30px 30px',
        opacity: 0.2
      }} />

      <HudOverlay />

      <div 
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, zIndex: 2, cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={(e) => {
          handleMouseMoveMap(e);
          if (hoveredCountry && !isDragging) {
            setTooltipPos({ x: e.clientX, y: e.clientY });
          }
        }}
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
                  const countryName = geo.properties.name;
                  const data = countryData[countryName];
                  const isHighlighted = !!data;
                  const isSelected = selectedCountry === countryName;
                  const regime = isHighlighted ? data.regime : null;
                  
                  let fillColor = isHighlighted ? REGIME_COLORS[regime] : "rgba(0, 229, 255, 0.03)";
                  if (isSelected) fillColor = "#00E5FF";
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={(e) => handleMouseEnter(geo, e)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => handleCountryClick(geo)}
                      style={{
                        default: {
                          fill: fillColor,
                          stroke: isSelected ? "#FFFFFF" : "#00E5FF",
                          strokeWidth: (isSelected ? 1.5 : 0.2) / zoom,
                          outline: "none",
                          opacity: isHighlighted ? 0.9 : 1
                        },
                        hover: {
                          fill: isHighlighted ? (isSelected ? "#00E5FF" : fillColor) : "rgba(0, 229, 255, 0.2)",
                          stroke: "#00E5FF",
                          strokeWidth: 0.5 / zoom,
                          outline: "none",
                          filter: 'drop-shadow(0 0 2px #00E5FF)',
                          cursor: isHighlighted ? 'pointer' : 'default',
                          opacity: 1
                        },
                        pressed: {
                          fill: fillColor,
                          stroke: "#00E5FF",
                          strokeWidth: 0.5 / zoom,
                          outline: "none",
                        }
                      }}
                    />
                  );
                })}
                {!isDragging && filteredGeographies.map((geo) => {
                  if (countryData[geo.properties.name]) {
                    const centroid = geoCentroid(geo);
                    return (
                      <Marker key={`${geo.rsmKey}-marker`} coordinates={centroid}>
                        <text 
                          y="3" 
                          fontSize={8} 
                          textAnchor="middle" 
                          fill="#FFFFFF" 
                          style={{ 
                            pointerEvents: "none", 
                            textShadow: '0px 0px 4px #000000, 0px 0px 4px #000000', 
                            fontWeight: '600', 
                            fontFamily: 'Inter, system-ui, sans-serif' 
                          }}
                        >
                          {countryData[geo.properties.name].name.toUpperCase()}
                        </text>
                      </Marker>
                    );
                  }
                  return null;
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

      {hoveredCountry && (
        <div
          style={{
            position: 'fixed',
            left: `${tooltipPos.x + 15}px`,
            top: `${tooltipPos.y + 15}px`,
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
          <div style={{ fontWeight: 'bold', borderBottom: '1px solid #00E5FF', paddingBottom: '4px', marginBottom: '8px' }}>
            {hoveredCountry.name.toUpperCase()}
          </div>
          <div>REGIME: {hoveredCountry.regime.toUpperCase()}</div>
          <div>PMI: {hoveredCountry.pmi}</div>
          <div>GDP_DELTA: {hoveredCountry.gdpDelta > 0 ? '+' : ''}{hoveredCountry.gdpDelta}%</div>
          <div>YIELD_CURVE: {hoveredCountry.yieldCurve.toUpperCase()}</div>
        </div>
      )}
    </div>
  );
}
