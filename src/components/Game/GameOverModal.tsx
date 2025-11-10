/**
 * GameOverModal Component
 * Modal shown when player loses the game
 */

import React from 'react';
import './GameModal.css';

interface GameOverModalProps {
  winnerName: string;
  betAmount: number;
  onPlayAgain: () => void;
  onExit: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({
  winnerName,
  betAmount,
  onPlayAgain,
  onExit,
}) => {
  return (
    <div className="game-modal__overlay">
      <div className="game-modal game-modal--lose">
        <div className="game-modal__icon">😔</div>
        <h2 className="game-modal__title">Game Over</h2>
        <p className="game-modal__message">
          {winnerName} venceu o jogo!
        </p>

        <div className="game-modal__prizes">
          <div className="game-modal__prize">
            <span className="game-modal__prize-label">Você perdeu:</span>
            <span className="game-modal__prize-value game-modal__prize-value--loss">
              -${betAmount.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="game-modal__encouragement">
          <p>Não desanime! Tente novamente.</p>
        </div>

        <div className="game-modal__actions">
          <button className="game-modal__button game-modal__button--primary" onClick={onPlayAgain}>
            Jogar Novamente
          </button>
          <button className="game-modal__button game-modal__button--secondary" onClick={onExit}>
            Voltar ao Lobby
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;
