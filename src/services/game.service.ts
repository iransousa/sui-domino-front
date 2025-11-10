/**
 * Game Service
 * Handles game logic, state management, and validation
 */

import type { Tile } from '../types/game.types';
import { BoardMobile } from '../types/game.types';

class GameService {
  /**
   * Check if a tile can be played on the board
   */
  canPlayTile(tile: Tile, boardEnds: Tile | undefined): { left: boolean; right: boolean } {
    if (!boardEnds) {
      // First tile can be played anywhere (if it's 6-6)
      return { left: tile.left === 6 && tile.right === 6, right: false };
    }

    const canPlayLeft = tile.left === boardEnds.left || tile.right === boardEnds.left;
    const canPlayRight = tile.left === boardEnds.right || tile.right === boardEnds.right;

    return { left: canPlayLeft, right: canPlayRight };
  }

  /**
   * Check if player has any valid moves
   */
  hasValidMoves(tiles: Tile[], boardEnds: Tile | undefined): boolean {
    if (!boardEnds || tiles.length === 0) return false;

    return tiles.some((tile) => {
      const { left, right } = this.canPlayTile(tile, boardEnds);
      return left || right;
    });
  }

  /**
   * Mark tiles as available/unavailable based on board ends
   */
  updateTilesAvailability(tiles: Tile[], boardEnds: Tile | undefined): Tile[] {
    if (!boardEnds) {
      // First tile - only 6-6 can be played
      return tiles.map((tile) => ({
        ...tile,
        available: tile.left === 6 && tile.right === 6,
      }));
    }

    return tiles.map((tile) => {
      const { left, right } = this.canPlayTile(tile, boardEnds);
      return {
        ...tile,
        available: left || right,
      };
    });
  }

  /**
   * Build board layout for desktop view
   * Based on the Angular implementation montarBoard()
   */
  buildDesktopBoard(
    board: Tile[],
    firstTile: Tile
  ): {
    leftTiles: Tile[];
    leftPlusTile?: Tile;
    centerTiles: Tile[];
    rightPlusTile?: Tile;
    rightTiles: Tile[];
    centerIndex: number;
  } {
    if (board.length === 0) {
      return {
        leftTiles: [],
        centerTiles: [],
        rightTiles: [],
        centerIndex: -1,
      };
    }

    // Find index of first tile
    const centerIndex = board.findIndex(
      (tile) => tile.left === firstTile.left && tile.right === firstTile.right
    );

    if (centerIndex === -1) {
      return {
        leftTiles: [],
        centerTiles: board,
        rightTiles: [],
        centerIndex: -1,
      };
    }

    // Simple layout if less than 10 tiles
    if (board.length <= 9) {
      return {
        leftTiles: [],
        centerTiles: board,
        rightTiles: [],
        centerIndex,
      };
    }

    // Calculate slice ranges (4 tiles before and after center)
    const start = Math.max(0, centerIndex - 4);
    const end = Math.min(board.length, centerIndex + 5);

    const centerTiles = board.slice(start, end);

    // Left plus tile (5th tile before center)
    const leftPlusTile = centerIndex >= 5 ? board[centerIndex - 5] : undefined;

    // Right plus tile (5th tile after center)
    const rightPlusTile = centerIndex + 5 < board.length ? board[centerIndex + 5] : undefined;

    // Left tiles (beyond 5th tile before center)
    const leftTiles =
      centerIndex >= 6
        ? board
            .slice(0, centerIndex - 5)
            .reverse()
            .map((tile) => ({ left: tile.right, right: tile.left }))
        : [];

    // Right tiles (beyond 5th tile after center)
    const rightTiles = board
      .slice(centerIndex + 6)
      .reverse()
      .map((tile) => ({ left: tile.right, right: tile.left }));

    return {
      leftTiles,
      leftPlusTile,
      centerTiles,
      rightPlusTile,
      rightTiles,
      centerIndex,
    };
  }

  /**
   * Build board layout for mobile view
   * Based on the Angular implementation montarBoardMobile()
   * This is a complex layout that handles wrapping tiles in multiple rows
   */
  buildMobileBoard(board: Tile[], firstTile: Tile): BoardMobile {
    const mobileBoard = new BoardMobile();

    if (board.length === 0) {
      return mobileBoard;
    }

    // Find index of first tile
    const index = board.findIndex(
      (tile) => tile.left === firstTile.left && tile.right === firstTile.right
    );

    if (index === -1) {
      return mobileBoard;
    }

    // Main row (2 tiles before and 2 after center)
    const startMain = Math.max(0, index - 2);
    const endMain = Math.min(board.length, index + 3);
    mobileBoard.fileiraPrincipal = board.slice(startMain, endMain);

    // Associative tiles (connecting pieces)
    if (index >= 3) {
      mobileBoard.pedraAssociativaLeftUm = board[index - 3];
    }

    if (index + 3 < board.length) {
      mobileBoard.pedraAssociativaRighUm = board[index + 3];
    }

    // Upper left row (4th to 8th tile before center)
    if (index >= 4) {
      const leftStart = Math.max(0, index - 8);
      const leftEnd = index - 3;
      mobileBoard.fileiraLeftSuperior = board
        .slice(leftStart, leftEnd)
        .reverse()
        .map((tile) => ({ left: tile.right, right: tile.left }));
    }

    // Second associative tile
    if (index >= 9) {
      mobileBoard.pedraAssociativaLeftDois = board[index - 9];
    }

    // Final upper row (beyond 9th tile)
    if (index >= 10) {
      const finalStart = Math.max(0, index >= 15 ? index - 15 : 0);
      const finalEnd = index - 9;
      mobileBoard.fileiraSuperiorFinal = board
        .slice(finalStart, finalEnd)
        .reverse()
        .map((tile) => ({ left: tile.right, right: tile.left }));
    }

    // Lower right row (5th to 8th tile after center)
    mobileBoard.fileiraRigthInferior = board
      .slice(index + 4, index + 8)
      .reverse()
      .map((tile) => ({ left: tile.right, right: tile.left }));

    // Right associative tile
    if (index + 8 < board.length) {
      mobileBoard.pedraAssociativaRigthDois = board[index + 8];
    }

    // Final lower row (beyond 9th tile after center)
    mobileBoard.fileirarInferiorFinal = board.slice(index + 9);

    return mobileBoard;
  }

  /**
   * Distribute players in circular order starting from current player
   * Based on the Angular implementation distribuirJogadores()
   */
  distributePlayersForUI(
    players: any[],
    currentPlayerId: number
  ): {
    player1: any;
    player2: any;
    player3?: any;
    player4?: any;
  } {
    // Sort by position
    const sorted = [...players].sort((a, b) => a.position - b.position);

    // Find current player index
    const currentIndex = sorted.findIndex((p) => {
      const playerId = typeof p.player === 'string' ? JSON.parse(p.player).id : p.player.id;
      return playerId === currentPlayerId;
    });

    // Rearrange with current player first
    const rearranged = [...sorted.slice(currentIndex), ...sorted.slice(0, currentIndex)];

    return {
      player1: rearranged[0],
      player2: rearranged[1],
      player3: rearranged[2],
      player4: rearranged[3],
    };
  }

  /**
   * Calculate if player should automatically pass
   */
  shouldAutoPass(tiles: Tile[], boardEnds: Tile | undefined, drawPileCount: number): boolean {
    // If no valid moves and no tiles to draw, must pass
    return !this.hasValidMoves(tiles, boardEnds) && drawPileCount === 0;
  }

  /**
   * Calculate if player must buy tiles
   */
  mustBuyTile(tiles: Tile[], boardEnds: Tile | undefined, drawPileCount: number): boolean {
    // If no valid moves but tiles available to draw, must buy
    return !this.hasValidMoves(tiles, boardEnds) && drawPileCount > 0;
  }

  /**
   * Play sound effect
   */
  playSound(soundName: 'tile_played' | 'shuffle' | 'message' | 'win' | 'lose', muted: boolean = false): void {
    if (muted) return;

    const soundMap: Record<string, string> = {
      tile_played: '/assets/sounds/pedra_jogada.mp3',
      shuffle: '/assets/sounds/embaralhando.mp3',
      message: '/assets/sounds/message_received.mp3',
      win: '/assets/sounds/sound-win.mp3',
      lose: '/assets/sounds/sound-down.mp3',
    };

    const soundPath = soundMap[soundName];
    if (soundPath) {
      const audio = new Audio(soundPath);
      audio.load();
      audio.play().catch((error) => {
        console.warn('Could not play sound:', error);
      });
    }
  }
}

// Export singleton instance
export const gameService = new GameService();
export default gameService;
