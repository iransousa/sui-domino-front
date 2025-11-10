/**
 * PlayerHand Component
 * Displays the player's tiles at the bottom of the screen
 */

import React from 'react';
import type { Tile } from '../../types/game.types';
import DominoTile from './DominoTile';
import './PlayerHand.css';

interface PlayerHandProps {
  tiles: Tile[];
  selectedTileIndex: number | null;
  onTileClick: (tile: Tile, index: number) => void;
  isMyTurn: boolean;
}

const PlayerHand: React.FC<PlayerHandProps> = ({
  tiles,
  selectedTileIndex,
  onTileClick,
  isMyTurn,
}) => {
  return (
    <div className="player-hand">
      <div className="player-hand__tiles">
        {tiles.map((tile, index) => (
          <DominoTile
            key={`${tile.left}-${tile.right}-${index}`}
            tile={tile}
            size="normal"
            position="vertical"
            available={isMyTurn && (tile.available ?? true)}
            selected={selectedTileIndex === index}
            onClick={() => onTileClick(tile, index)}
            className="player-hand__tile"
          />
        ))}
      </div>
      {!isMyTurn && (
        <div className="player-hand__overlay">
          <span>Aguarde sua vez...</span>
        </div>
      )}
    </div>
  );
};

export default PlayerHand;
