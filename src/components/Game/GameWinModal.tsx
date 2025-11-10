/**
 * GameWinModal Component
 * Modal shown when player wins the game
 */

import React from 'react';
import './GameModal.css';

interface GameWinModalProps {
  betAmount: number;
  betTotal: number;
  onPlayAgain: () => void;
  onExit: () => void;
  transactionUrl?: string;
}

const GameWinModal: React.FC<GameWinModalProps> = ({
  betAmount,
  betTotal,
  onPlayAgain,
  onExit,
  transactionUrl,
}) => {
  return (
    <div className="game-modal__overlay">
      <div className="game-modal game-modal--win">
        <div className="game-modal__icon">🏆</div>
        <h2 className="game-modal__title">Parabéns!</h2>
        <p className="game-modal__message">Você venceu o jogo!</p>

        <div className="game-modal__prizes">
          <div className="game-modal__prize">
            <span className="game-modal__prize-label">Aposta:</span>
            <span className="game-modal__prize-value">
              ${betAmount.toFixed(2)}
            </span>
          </div>
          <div className="game-modal__prize game-modal__prize--total">
            <span className="game-modal__prize-label">Prêmio Total:</span>
            <span className="game-modal__prize-value">
              ${betTotal.toFixed(2)}
            </span>
          </div>
        </div>

        {transactionUrl && (
          <div className="game-modal__transaction">
            <p>Transação blockchain confirmada!</p>
            <a
              href={transactionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="game-modal__link"
            >
              Ver Transação 🔗
            </a>
          </div>
        )}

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

export default GameWinModal;
