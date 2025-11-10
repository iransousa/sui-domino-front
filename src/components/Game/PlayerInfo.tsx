/**
 * PlayerInfo Component
 * Displays player information including avatar, name, and tile count
 */

import React from 'react';
import type { PlayerInfo as PlayerInfoType } from '../../types/game.types';
import './PlayerInfo.css';

interface PlayerInfoProps {
  player: PlayerInfoType;
  size?: 'small' | 'normal';
  showTileCount?: boolean;
}

const PlayerInfo: React.FC<PlayerInfoProps> = ({
  player,
  size = 'normal',
  showTileCount = true
}) => {
  const containerClasses = [
    'player-info',
    `player-info--${size}`,
    player.isMyTurn ? 'player-info--active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Get initials from name for avatar
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={containerClasses}>
      <div
        className="player-info__avatar"
        style={{ borderColor: player.borderColor || '#fff' }}
      >
        {player.avatar ? (
          <img src={player.avatar} alt={player.name} />
        ) : (
          <span className="player-info__initials">{getInitials(player.name)}</span>
        )}
      </div>
      <div className="player-info__details">
        <span className="player-info__name">{player.name}</span>
        {showTileCount && (
          <span className="player-info__tiles">
            {player.tilesCount} {player.tilesCount === 1 ? 'peça' : 'peças'}
          </span>
        )}
      </div>
    </div>
  );
};

export default PlayerInfo;
