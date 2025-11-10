/**
 * GameControls Component
 * Action buttons for the game (buy tile, pass turn, leave)
 */

import React from 'react';
import './GameControls.css';

interface GameControlsProps {
  canBuyTile: boolean;
  canPass: boolean;
  drawPileCount: number;
  onBuyTile: () => void;
  onPass: () => void;
  onLeave: () => void;
  isMyTurn: boolean;
}

const GameControls: React.FC<GameControlsProps> = ({
  canBuyTile,
  canPass,
  drawPileCount,
  onBuyTile,
  onPass,
  onLeave,
  isMyTurn,
}) => {
  return (
    <div className="game-controls">
      <button
        className="game-controls__button game-controls__button--buy"
        onClick={onBuyTile}
        disabled={!isMyTurn || !canBuyTile || drawPileCount === 0}
        title={`Comprar peça (${drawPileCount} disponíveis)`}
      >
        <span className="game-controls__icon">🎲</span>
        <span>Comprar</span>
        {drawPileCount > 0 && (
          <span className="game-controls__badge">{drawPileCount}</span>
        )}
      </button>

      <button
        className="game-controls__button game-controls__button--pass"
        onClick={onPass}
        disabled={!isMyTurn || !canPass}
        title="Passar a vez"
      >
        <span className="game-controls__icon">⏭️</span>
        <span>Passar</span>
      </button>

      <button
        className="game-controls__button game-controls__button--leave"
        onClick={onLeave}
        title="Sair do jogo"
      >
        <span className="game-controls__icon">🚪</span>
        <span>Sair</span>
      </button>
    </div>
  );
};

export default GameControls;
