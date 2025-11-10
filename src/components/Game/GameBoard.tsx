/**
 * GameBoard Component
 * Displays the played tiles on the board with complex layout logic
 */

import React from 'react';
import type { Tile } from '../../types/game.types';
import DominoTile from './DominoTile';
import './GameBoard.css';

interface GameBoardProps {
  board: Tile[];
  centerTiles: Tile[];
  leftTiles: Tile[];
  rightTiles: Tile[];
  leftPlusTile?: Tile;
  rightPlusTile?: Tile;
  canPlayLeft: boolean;
  canPlayRight: boolean;
  onPlayLeft?: () => void;
  onPlayRight?: () => void;
  centerIndex: number;
}

const GameBoard: React.FC<GameBoardProps> = ({
  board,
  centerTiles,
  leftTiles,
  rightTiles,
  leftPlusTile,
  rightPlusTile,
  canPlayLeft,
  canPlayRight,
  onPlayLeft,
  onPlayRight,
  centerIndex,
}) => {
  // Show simple layout for small boards
  if (board.length <= 9) {
    return (
      <div className="game-board game-board--simple">
        <div className="game-board__center">
          {board.map((tile, index) => (
            <DominoTile
              key={`board-${index}`}
              tile={tile}
              size="small"
              className="game-board__tile"
            />
          ))}
        </div>
        {board.length > 0 && (
          <>
            {canPlayLeft && onPlayLeft && (
              <button
                className="game-board__play-button game-board__play-button--left"
                onClick={onPlayLeft}
              >
                ← Jogar
              </button>
            )}
            {canPlayRight && onPlayRight && (
              <button
                className="game-board__play-button game-board__play-button--right"
                onClick={onPlayRight}
              >
                Jogar →
              </button>
            )}
          </>
        )}
      </div>
    );
  }

  // Complex layout for large boards
  return (
    <div className="game-board game-board--complex">
      {/* Left section */}
      <div className="game-board__section game-board__section--left">
        {leftTiles.length > 0 && (
          <div className="game-board__row game-board__row--left">
            {leftTiles.map((tile, index) => (
              <DominoTile
                key={`left-${index}`}
                tile={tile}
                size="small"
                className="game-board__tile"
              />
            ))}
          </div>
        )}
        {leftPlusTile && (
          <div className="game-board__row game-board__row--left-plus">
            <DominoTile
              tile={leftPlusTile}
              size="small"
              position="vertical"
              className="game-board__tile"
            />
          </div>
        )}
        {canPlayLeft && onPlayLeft && centerIndex >= 4 && (
          <button
            className="game-board__play-button game-board__play-button--left-top"
            onClick={onPlayLeft}
          >
            ↑
          </button>
        )}
      </div>

      {/* Center section */}
      <div className="game-board__section game-board__section--center">
        {centerIndex < 4 && canPlayLeft && onPlayLeft && (
          <button
            className="game-board__play-button game-board__play-button--center-left"
            onClick={onPlayLeft}
          >
            ← Jogar
          </button>
        )}
        <div className="game-board__center">
          {centerTiles.map((tile, index) => (
            <DominoTile
              key={`center-${index}`}
              tile={tile}
              size="small"
              className="game-board__tile"
            />
          ))}
        </div>
        {centerIndex + 5 > board.length && canPlayRight && onPlayRight && (
          <button
            className="game-board__play-button game-board__play-button--center-right"
            onClick={onPlayRight}
          >
            Jogar →
          </button>
        )}
      </div>

      {/* Right section */}
      <div className="game-board__section game-board__section--right">
        {rightPlusTile && (
          <div className="game-board__row game-board__row--right-plus">
            <DominoTile
              tile={rightPlusTile}
              size="small"
              position="vertical"
              className="game-board__tile"
            />
          </div>
        )}
        {canPlayRight && onPlayRight && centerIndex + 5 <= board.length && (
          <button
            className="game-board__play-button game-board__play-button--right-top"
            onClick={onPlayRight}
          >
            ↓
          </button>
        )}
        {rightTiles.length > 0 && (
          <div className="game-board__row game-board__row--right">
            {rightTiles.map((tile, index) => (
              <DominoTile
                key={`right-${index}`}
                tile={tile}
                size="small"
                className="game-board__tile"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GameBoard;
