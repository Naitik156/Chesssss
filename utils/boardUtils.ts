
import { Square } from '../types';

export const getSquareFromCoords = (x: number, y: number, boardSize: number): Square => {
  const cellSize = boardSize / 8;
  const col = Math.floor(x / cellSize);
  const row = 7 - Math.floor(y / cellSize);
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  return `${files[col]}${row + 1}`;
};

export const getCoordsFromSquare = (square: Square, boardSize: number): { x: number, y: number } => {
  const cellSize = boardSize / 8;
  const file = square[0];
  const rank = parseInt(square[1]);
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const col = files.indexOf(file);
  const row = 8 - rank;
  return {
    x: col * cellSize + cellSize / 2,
    y: row * cellSize + cellSize / 2
  };
};

export const getIndexFromSquare = (square: Square) => {
  const file = square.charCodeAt(0) - 97;
  const rank = parseInt(square[1]) - 1;
  return { file, rank };
};
