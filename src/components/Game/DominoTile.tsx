/**
 * DominoTile Component
 * Renders a single domino tile with dots based on the values
 * Based on the Angular pedra.component
 */

import React from 'react';
import type { Tile, TileSize, TilePosition } from '../../types/game.types';
import './DominoTile.css';

interface DominoTileProps {
  tile: Tile;
  size?: TileSize;
  position?: TilePosition;
  available?: boolean;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

const DominoTile: React.FC<DominoTileProps> = ({
  tile,
  size = 'normal',
  position,
  available = true,
  selected = false,
  onClick,
  className = '',
}) => {
  // Auto-determine position if not specified
  const tilePosition = position || (tile.left === tile.right ? 'vertical' : 'horizontal');

  const renderDots = (value: number) => {
    const colorMap: Record<number, string> = {
      0: 'transparent',
      1: '#006FFF',
      2: '#00BE33',
      3: '#FF1400',
      4: '#777771',
      5: '#006FFF',
      6: '#FFBE00',
    };

    const color = colorMap[value] || '#000';

    // Case 0: no dots
    if (value === 0) {
      return <div className="case0"></div>;
    }

    // Case 1: single center dot
    if (value === 1) {
      return (
        <div className="case1">
          <div className="circle" style={{ backgroundColor: color }}></div>
        </div>
      );
    }

    // Case 2: two diagonal dots
    if (value === 2) {
      return (
        <div className="case2">
          <div className="container-top">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-bottom">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
        </div>
      );
    }

    // Case 3: three diagonal dots
    if (value === 3) {
      return (
        <div className="case3">
          <div className="container-top">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-center">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-bottom">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
        </div>
      );
    }

    // Case 4: four corner dots
    if (value === 4) {
      return (
        <div className="case4">
          <div className="container-top">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-bottom">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
        </div>
      );
    }

    // Case 5: four corners + center
    if (value === 5) {
      return (
        <div className="case5">
          <div className="container-top">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-center">
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-bottom">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
        </div>
      );
    }

    // Case 6: six dots (two columns)
    if (value === 6) {
      return (
        <div className="case6">
          <div className="container-top">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-center">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
          <div className="container-bottom">
            <div className="circle" style={{ backgroundColor: color }}></div>
            <div className="circle" style={{ backgroundColor: color }}></div>
          </div>
        </div>
      );
    }

    return null;
  };

  const tileClasses = [
    'domino-tile',
    `domino-tile--${size}`,
    tilePosition === 'horizontal' ? 'domino-tile--horizontal' : '',
    selected ? 'domino-tile--selected' : '',
    !available ? 'domino-tile--disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = () => {
    if (available && onClick) {
      onClick();
    }
  };

  return (
    <div className={tileClasses} onClick={handleClick}>
      <div className="domino-tile__half">{renderDots(tile.left)}</div>
      <div className="domino-tile__divider"></div>
      <div className="domino-tile__half">{renderDots(tile.right)}</div>
    </div>
  );
};

export default DominoTile;
