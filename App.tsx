
import React, { useState, useCallback, useMemo } from 'react';
import { Chess } from 'chess.js';
import ChessBoard from './components/ChessBoard';
import { GameState } from './types';

const App: React.FC = () => {
  const game = useMemo(() => new Chess(), []);
  const [gameState, setGameState] = useState<GameState>({
    fen: game.fen(),
    turn: 'w',
    history: [],
    isGameOver: false,
    winner: null,
  });

  const handleGameUpdate = useCallback((state: GameState) => {
    setGameState(state);
  }, []);

  const undoMove = () => {
    game.undo();
    handleGameUpdate({
      fen: game.fen(),
      turn: game.turn(),
      history: game.history(),
      isGameOver: game.isGameOver(),
      winner: null,
    });
  };

  return (
    <div className="h-screen w-full flex flex-col md:flex-row bg-[#262421] text-white">
      {/* Sidebar - Left (Desktop) */}
      <div className="w-full md:w-80 flex-shrink-0 bg-[#21201d] flex flex-col border-r border-neutral-800 p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
            <i className="fa-solid fa-chess-knight text-xl"></i>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">ChessPro</h1>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mb-6">
            <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-3">Status</h2>
            <div className={`p-4 rounded-lg bg-neutral-800 border-l-4 ${gameState.turn === 'w' ? 'border-white' : 'border-black'}`}>
              <p className="text-lg font-medium">
                {gameState.isGameOver 
                  ? (gameState.winner === 'draw' ? "Game Drawn" : `Winner: ${gameState.winner === 'w' ? 'White' : 'Black'}`)
                  : `${gameState.turn === 'w' ? "White" : "Black"}'s Turn`
                }
              </p>
              {gameState.isGameOver && (
                <p className="text-sm text-neutral-400 mt-1">Checkmate or Stalemate</p>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest mb-3">Moves</h2>
            <div className="grid grid-cols-2 gap-2 max-h-[40vh] overflow-y-auto pr-2">
              {gameState.history.map((move, i) => (
                <div key={i} className="bg-neutral-800/50 p-2 rounded text-sm text-center font-mono border border-neutral-700/30">
                  <span className="text-neutral-500 mr-2">{Math.floor(i / 2) + 1}.</span>
                  {move}
                </div>
              ))}
              {gameState.history.length === 0 && (
                <p className="col-span-2 text-center text-neutral-600 italic py-4">No moves yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-neutral-800 space-y-3">
          <button 
            onClick={undoMove}
            disabled={gameState.history.length === 0}
            className="w-full py-3 bg-neutral-700 hover:bg-neutral-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-rotate-left"></i> Undo Move
          </button>
          <div className="bg-neutral-800/40 p-3 rounded text-[10px] text-neutral-500 text-center uppercase tracking-tighter">
            Tip: Left-click and drag to draw planning arrows. Click piece to move.
          </div>
        </div>
      </div>

      {/* Board Container */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-4 px-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-neutral-600 rounded"></div>
              <span className="font-semibold text-neutral-300">Opponent</span>
            </div>
            {/* Clock removed */}
          </div>
          
          <ChessBoard game={game} onGameUpdate={handleGameUpdate} />

          <div className="w-full flex justify-between items-center mt-4 px-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded"></div>
              <span className="font-semibold text-neutral-300">You</span>
            </div>
            {/* Clock removed */}
          </div>
        </div>
      </main>

      {/* Toast Notification (if game over) */}
      {gameState.isGameOver && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-neutral-900 border border-neutral-700 p-8 rounded-xl shadow-2xl max-w-sm w-full text-center">
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fa-solid fa-crown text-4xl text-white"></i>
            </div>
            <h2 className="text-3xl font-bold mb-2">Game Over</h2>
            <p className="text-neutral-400 mb-8">
              {gameState.winner === 'draw' ? "It's a draw!" : `${gameState.winner === 'w' ? 'White' : 'Black'} wins by checkmate.`}
            </p>
            <button 
              onClick={() => { game.reset(); handleGameUpdate({ fen: game.fen(), turn: 'w', history: [], isGameOver: false, winner: null }); }}
              className="w-full py-4 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-lg transition-colors"
            >
              New Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
