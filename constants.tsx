
import React from 'react';
import { Color, PieceType } from './types';

export const COLORS = {
  lightSquare: '#ebecd0',
  darkSquare: '#779556',
  coordinateLight: '#779556',
  coordinateDark: '#ebecd0',
  highlightMove: 'rgba(255, 255, 0, 0.5)',
  arrowDefault: 'rgba(255, 170, 0, 0.8)',
};

// SVG paths for Neo-style chess pieces (common open-source paths)
const PieceSVG: React.FC<{ type: PieceType; color: Color }> = ({ type, color }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? '#FFFFFF' : '#454545';
  const stroke = isWhite ? '#000000' : '#FFFFFF';

  // Using a simplified set of paths that represent the visual style from the image
  const renderPaths = () => {
    switch (type) {
      case 'p': // Pawn
        return <path d="M25 40c0-6 5-10 5-15s-3-7-5-7-5 2-5 7 5 9 5 15zm-7 5h14v2H18v-2zm-2 4h18v2H16v-2z" strokeWidth="2" />;
      case 'r': // Rook
        return <path d="M17 12v5h16v-5h-3v2h-2v-2h-2v2h-2v-2h-2v2h-2v-2h-3zm2 7v16h12V19H19zm-3 18h18v4H16v-4z" strokeWidth="2" />;
      case 'n': // Knight
        return <path d="M22 10c-3 0-7 3-7 10 0 5 2 7 2 7l-2 5h14l-2-5s2-2 2-7c0-7-4-10-7-10zm-2 5s1 1 2 1 2-1 2-1" strokeWidth="2" />;
      case 'b': // Bishop
        return <path d="M25 10c-5 0-7 5-7 10s2 15 7 15 7-10 7-15-2-10-7-10zm-5 25h10v3H20v-3z" strokeWidth="2" />;
      case 'q': // Queen
        return <path d="M25 8l-4 6-6-2 3 8-7 4 7 4-3 8 10-2 10 2-3-8 7-4-7-4 3-8-6 2-4-6zm-7 30h14v3H18v-3z" strokeWidth="2" />;
      case 'k': // King
        return <path d="M25 6v4m-2-2h4m-2 2c-5 0-9 4-9 10s4 15 9 15 9-9 9-15-4-10-9-10zm-9 28h18v3H16v-3z" strokeWidth="2" />;
      default:
        return null;
    }
  };

  return (
    <svg viewBox="0 0 50 50" className="w-full h-full drop-shadow-md">
      <g fill={fill} stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        {renderPaths()}
      </g>
    </svg>
  );
};

export default PieceSVG;
