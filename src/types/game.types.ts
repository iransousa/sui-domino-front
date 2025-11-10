/**
 * Types and Interfaces for Domino Game
 * Based on the Angular implementation with Socket.IO events
 */

// Tile (Pedra) represents a single domino tile
export interface Tile {
  left: number;
  right: number;
  available?: boolean;
  id?: string;
}

// Player information
export interface Player {
  position: number;
  qtdPdras: number; // Quantidade de pedras
  name: string;
  id: number;
  avatar?: string;
}

// Player for game turn
export interface PlayerGameTurn {
  id: number;
  name: string;
}

// Game state received from WebSocket
export interface GameStateUpdate {
  betAmount: number;
  betTotal: number;
  board: Tile[];
  boardEnds: Tile;
  currentTurn: string; // JSON string of PlayerGameTurn
  hands: Tile[];
  players: Player[];
  roomId: string;
  drawPileCount: number;
  primeiraPedraDoBoard: Tile;
}

// Match found event
export interface MatchFound {
  betAmount: number;
  betTotal: number;
  board: Tile[];
  currentTurn: string;
  drawPileCount: number;
  firstPlayer: string;
  hands: Tile[];
  players: Player[];
  roomId: string;
  totalPlayers: number;
  youAreFirstPlayer: boolean;
  yourPosition: number;
}

// End game event
export interface EndGame {
  roomId: string;
  winner: any; // JSON string of PlayerGameTurn
  scores: any[];
  players: Player[];
  finalBoard: Tile[];
  drawPileCount: number;
  yourFinalHandScore: number;
}

// Play tile action
export interface PlayTile {
  tile: Tile;
  side: 'left' | 'right';
}

// Chat message
export interface ChatMessage {
  id?: number;
  roomId: number | string;
  timestamp: Date | string;
  message: string;
  userName?: string;
  playerId: number;
}

// Chat history
export interface ChatHistory {
  chatHistory: ChatReceived[];
}

export interface ChatReceived {
  playerId: string; // JSON string
  message: string;
  timestamp: string;
}

// Board layout for mobile (complex layout logic)
export class BoardMobile {
  fileiraSuperiorFinal: Tile[] = [];
  pedraAssociativaLeftDois?: Tile;
  fileiraLeftSuperior: Tile[] = [];
  pedraAssociativaLeftUm?: Tile;
  fileiraPrincipal: Tile[] = [];
  pedraAssociativaRighUm?: Tile;
  fileiraRigthInferior: Tile[] = [];
  pedraAssociativaRigthDois?: Tile;
  fileirarInferiorFinal: Tile[] = [];
}

// Local game state management
export interface GameState {
  roomId: string | null;
  players: PlayerInfo[];
  myTiles: Tile[];
  board: Tile[];
  boardEnds?: Tile;
  drawPileCount: number;
  currentTurn: PlayerGameTurn | null;
  betAmount: number;
  betTotal: number;
  isMyTurn: boolean;
  selectedTile: Tile | null;
  gameOver: boolean;
  winner: PlayerGameTurn | null;
  canPass: boolean;
  mustBuyTile: boolean;
  showBuyTileModal: boolean;
}

// Player info for UI display
export interface PlayerInfo {
  id: number;
  name: string;
  position: number;
  tilesCount: number;
  isMyTurn: boolean;
  avatar?: string;
  borderColor?: string;
}

// WebSocket Topics (Events)
export enum TopicsEnum {
  // Incoming events (listen)
  GAME_STATE_UPDATE = 'game_state_update',
  MATCH_FOUND = 'match_found',
  GAME_OVER = 'game_over',
  RECEIVE_MESSAGE = 'receive_message',
  CHAT_HISTORY = 'get_chat_history',
  PLAYER_LEFT = 'player_left',
  ERROR = 'error',

  // Outgoing events (emit)
  REQUEST_GAME_STATE = 'request_game_state',
  PLAY_TILE = 'play_tile',
  BUY_TILE = 'buy_tile',
  PASS_TURN = 'pass_turn',
  SEND_MESSAGE = 'send_message',
  LEAVE_MATCH_MAKING = 'leave_match_making',
  JOIN_ROOM = 'join_room',
}

// Game configuration
export interface GameConfig {
  timerDuration: number; // seconds
  maxPlayers: number;
  minPlayers: number;
}

// Animation states
export type AnimationState = 'idle' | 'playing' | 'shuffling' | 'buying' | 'passing';

// Tile size variants
export type TileSize = 'small' | 'normal';

// Tile position/orientation
export type TilePosition = 'vertical' | 'horizontal';

// Keep compatibility with Angular version naming
export type Pedra = Tile;
