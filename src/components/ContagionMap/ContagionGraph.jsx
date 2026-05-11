import { useState } from 'react';
import { CONTAGION_NODES, CONTAGION_EDGES } from '../../constants/data';
import { COLORS, REGIME_COLORS } from '../../constants';

export default function ContagionGraph() {
  const [hoveredNode, setHoveredNode] = useState(null);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg width="100%" height="400" viewBox="0 0 800 400" style={{ background: COLORS.surface_secondary, borderRadius: '4px' }}>
        {/* Edges */}
        {CONTAGION_EDGES.map((edge, idx) => {
          const fromNode = CONTAGION_NODES.find(n => n.id === edge.from);
          const toNode = CONTAGION_NODES.find(n => n.id === edge.to);

          return (
            <line
              key={idx}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              stroke={COLORS.border}
              strokeWidth={edge.weight}
              opacity={0.5}
            />
          );
        })}

        {/* Nodes */}
        {CONTAGION_NODES.map(node => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.radius}
              fill={REGIME_COLORS[node.regime]}
              opacity={hoveredNode?.id === node.id ? 0.8 : 0.6}
              stroke={COLORS.border}
              strokeWidth="1"
              style={{ cursor: 'pointer', transition: 'opacity 200ms ease' }}
              onMouseEnter={() => setHoveredNode(node)}
              onMouseLeave={() => setHoveredNode(null)}
            />
            <text
              x={node.x}
              y={node.y}
              textAnchor="middle"
              dy="0.3em"
              fill={COLORS.text_primary}
              fontSize="10"
              fontWeight="600"
              pointerEvents="none"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>

      {hoveredNode && (
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            background: COLORS.surface_secondary,
            border: `1px solid ${COLORS.accent_cyan}`,
            borderRadius: '4px',
            padding: '8px 12px',
            fontSize: '11px',
            color: COLORS.text_primary,
            fontFamily: 'JetBrains Mono, monospace'
          }}
        >
          <div style={{ fontWeight: '600' }}>{hoveredNode.label}</div>
          <div>GDP: ${hoveredNode.gdp}B</div>
          <div>Regime: {hoveredNode.regime}</div>
        </div>
      )}
    </div>
  );
}
