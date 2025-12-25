
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chess, Square as ChessSquare, Move as ChessMove } from 'chess.js';
import PieceSVG, { COLORS } from '../constants';
import { Arrow, Move, GameState } from '../types';
import { getSquareFromCoords } from '../utils/boardUtils';
import ArrowOverlay from './ArrowOverlay';

interface ChessBoardProps {
  onGameUpdate: (state: GameState) => void;
  game: Chess;
}

const ChessBoard: React.FC<ChessBoardProps> = ({ onGameUpdate, game }) => {
  const [boardSize, setBoardSize] = useState(600);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [draggingArrow, setDraggingArrow] = useState<{ from: string; to: string } | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ x: number, y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  // Resize listener
  useEffect(() => {
    const handleResize = () => {
      const size = Math.min(window.innerWidth - 350, window.innerHeight - 100);
      setBoardSize(Math.max(300, size));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const updateParent = useCallback(() => {
    onGameUpdate({
      fen: game.fen(),
      turn: game.turn(),
      history: game.history(),
      isGameOver: game.isGameOver(),
      winner: game.isCheckmate() ? (game.turn() === 'w' ? 'b' : 'w') : game.isDraw() ? 'draw' : null,
    });
  }, [game, onGameUpdate]);

  const handleSquareClick = (square: string) => {
    // If we click a square while not dragging, it's a move selection or execution
    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    if (selectedSquare) {
      try {
        const move = game.move({
          from: selectedSquare as ChessSquare,
          to: square as ChessSquare,
          promotion: 'q', // Always promote to queen for simplicity
        });
        if (move) {
          setSelectedSquare(null);
          setArrows([]); // Clear arrows on move
          updateParent();
        } else {
          // Check if the new square is a friendly piece, if so, select it instead
          const piece = game.get(square as ChessSquare);
          if (piece && piece.color === game.turn()) {
            setSelectedSquare(square);
          } else {
            setSelectedSquare(null);
          }
        }
      } catch (e) {
        setSelectedSquare(null);
      }
    } else {
      const piece = game.get(square as ChessSquare);
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
      }
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const square = getSquareFromCoords(x, y, boardSize);

    setDragStartPos({ x: e.clientX, y: e.clientY });
    // Potential arrow start
    setDraggingArrow({ from: square, to: square });
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragStartPos || !draggingArrow || !boardRef.current) return;
    
    const dist = Math.sqrt(Math.pow(e.clientX - dragStartPos.x, 2) + Math.pow(e.clientY - dragStartPos.y, 2));
    
    // Only update "arrow" if we've dragged a minimum distance
    if (dist > 10) {
      const rect = boardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const square = getSquareFromCoords(x, y, boardSize);
      
      if (square !== draggingArrow.to) {
        setDraggingArrow({ ...draggingArrow, to: square });
      }
    }
  };

  const onMouseUp = (e: React.MouseEvent) => {
    if (!dragStartPos || !boardRef.current) return;
    
    const dist = Math.sqrt(Math.pow(e.clientX - dragStartPos.x, 2) + Math.pow(e.clientY - dragStartPos.y, 2));
    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const square = getSquareFromCoords(x, y, boardSize);

    if (dist < 15) {
      // It's a click, not a drag
      handleSquareClick(square);
    } else if (draggingArrow && draggingArrow.from !== draggingArrow.to) {
      // It's an arrow drag
      const newArrow: Arrow = { from: draggingArrow.from, to: draggingArrow.to, color: COLORS.arrowDefault };
      
      // Toggle logic: if arrow exists, remove it
      const exists = arrows.find(a => a.from === newArrow.from && a.to === newArrow.to);
      if (exists) {
        setArrows(arrows.filter(a => !(a.from === newArrow.from && a.to === newArrow.to)));
      } else {
        setArrows([...arrows, newArrow]);
      }
    }

    setDragStartPos(null);
    setDraggingArrow(null);
  };

  const renderBoard = () => {
    const squares = [];
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const boardState = game.board();

    for (let r = 7; r >= 0; r--) {
      for (let f = 0; f < 8; f++) {
        const square = `${files[f]}${r + 1}`;
        const isDark = (r + f) % 2 === 0;
        const piece = boardState[7 - r][f];
        const isSelected = selectedSquare === square;
        const lastMove = game.history({ verbose: true }).slice(-1)[0];
        const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);

        squares.push(
          <div
            key={square}
            className="relative flex items-center justify-center transition-colors duration-200"
            style={{
              width: `${boardSize / 8}px`,
              height: `${boardSize / 8}px`,
              backgroundColor: isDark ? COLORS.darkSquare : COLORS.lightSquare,
            }}
          >
            {/* Coordinate Labels */}
            {f === 0 && (
              <span 
                className="absolute top-1 left-1 text-[10px] font-bold z-10 select-none"
                style={{ color: isDark ? COLORS.coordinateDark : COLORS.coordinateLight }}
              >
                {r + 1}
              </span>
            )}
            {r === 0 && (
              <span 
                className="absolute bottom-1 right-1 text-[10px] font-bold z-10 select-none"
                style={{ color: isDark ? COLORS.coordinateDark : COLORS.coordinateLight }}
              >
                {files[f]}
              </span>
            )}

            {/* Selection Highlight */}
            {isSelected && (
              <div className="absolute inset-0 bg-yellow-400 opacity-40 z-0"></div>
            )}
            
            {/* Last Move Highlight */}
            {isLastMove && !isSelected && (
              <div className="absolute inset-0 bg-yellow-200 opacity-20 z-0"></div>
            )}

            {/* Valid Move Dots */}
            {selectedSquare && game.moves({ square: selectedSquare as ChessSquare, verbose: true }).some(m => m.to === square) && (
              <div className="absolute w-4 h-4 rounded-full bg-black bg-opacity-10 z-10 pointer-events-none"></div>
            )}

            {/* Piece Rendering */}
            {piece && (
              <div className="piece w-[85%] h-[85%] z-10 pointer-events-none">
                <PieceSVG type={piece.type} color={piece.color} />
              </div>
            )}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <div className="flex flex-col items-center">
      <div 
        ref={boardRef}
        className="relative chess-board-container shadow-2xl border-4 border-neutral-800 rounded-sm cursor-crosshair overflow-hidden"
        style={{ width: boardSize, height: boardSize }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
          {renderBoard()}
        </div>
        <ArrowOverlay arrows={arrows} currentDrag={draggingArrow} boardSize={boardSize} />
      </div>
      <div className="mt-4 flex gap-4">
        <button 
          onClick={() => { setArrows([]); setSelectedSquare(null); }}
          className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded text-sm font-medium transition-colors"
        >
          Clear Arrows
        </button>
        <button 
          onClick={() => { game.reset(); setArrows([]); setSelectedSquare(null); updateParent(); }}
          className="px-4 py-2 bg-red-900 hover:bg-red-800 rounded text-sm font-medium transition-colors"
        >
          Reset Game
        </button>
      </div>
    </div>
  );
};

export default ChessBoard;
