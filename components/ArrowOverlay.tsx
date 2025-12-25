
import React from 'react';
import { Arrow } from '../types';
import { getCoordsFromSquare, getSquareFromCoords } from '../utils/boardUtils';
import { COLORS } from '../constants';

interface ArrowOverlayProps {
  arrows: Arrow[];
  currentDrag: { from: string, to: string } | null;
  boardSize: number;
}

const ArrowOverlay: React.FC<ArrowOverlayProps> = ({ arrows, currentDrag, boardSize }) => {
  const renderArrow = (from: string, to: string, isPreview: boolean = false) => {
    if (from === to) return null;
    const start = getCoordsFromSquare(from, boardSize);
    const end = getCoordsFromSquare(to, boardSize);

    // Calculate angle and distance
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Draw an arrow with a slightly offset head
    const arrowWidth = 12;
    const headSize = 20;
    const opacity = isPreview ? 0.5 : 0.8;

    return (
      <g key={`${from}-${to}-${isPreview}`} className="pointer-events-none">
        <defs>
          <marker
            id={`arrowhead-${isPreview ? 'preview' : 'fixed'}`}
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill={isPreview ? '#ffa500' : '#ffa500'} fillOpacity={opacity} />
          </marker>
        </defs>
        <line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke={isPreview ? '#ffa500' : '#ffa500'}
          strokeWidth={arrowWidth}
          strokeOpacity={opacity}
          markerEnd={`url(#arrowhead-${isPreview ? 'preview' : 'fixed'})`}
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      width={boardSize}
      height={boardSize}
      className="absolute top-0 left-0 pointer-events-none z-20"
      style={{ overflow: 'visible' }}
    >
      {arrows.map(arrow => renderArrow(arrow.from, arrow.to))}
      {currentDrag && renderArrow(currentDrag.from, currentDrag.to, true)}
    </svg>
  );
};

export default ArrowOverlay;
