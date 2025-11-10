/**
 * DominoGame Component - Main Game Component
 * Integrates all game components and manages game state
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCurrentAccount } from '@mysten/dapp-kit';
import type {
  Tile,
  GameStateUpdate,
  EndGame,
  PlayerGameTurn,
  ChatMessage,
  PlayerInfo as PlayerInfoType,
} from '../../types/game.types';
import { TopicsEnum } from '../../types/game.types';
import websocketService, { gameWebSocket } from '../../services/websocket.service';
import gameService from '../../services/game.service';
import DominoTile from './DominoTile';
import GameBoard from './GameBoard';
import PlayerHand from './PlayerHand';
import PlayerInfo from './PlayerInfo';
import GameChat from './GameChat';
import GameTimer from './GameTimer';
import GameControls from './GameControls';
import GameWinModal from './GameWinModal';
import GameOverModal from './GameOverModal';
import './DominoGame.css';

const BACKEND_URL = 'http://localhost:3004'; // Backend WebSocket URL
const TIMER_DURATION = 30; // seconds

const DominoGame: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const account = useCurrentAccount();

  // Game state
  const [myTiles, setMyTiles] = useState<Tile[]>([]);
  const [board, setBoard] = useState<Tile[]>([]);
  const [boardEnds, setBoardEnds] = useState<Tile | undefined>(undefined);
  const [drawPileCount, setDrawPileCount] = useState(0);
  const [currentTurn, setCurrentTurn] = useState<PlayerGameTurn | null>(null);
  const [players, setPlayers] = useState<PlayerInfoType[]>([]);
  const [betAmount, setBetAmount] = useState(0);
  const [betTotal, setBetTotal] = useState(0);
  const [firstTile, setFirstTile] = useState<Tile | null>(null);

  // UI state
  const [selectedTileIndex, setSelectedTileIndex] = useState<number | null>(null);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [showBuyTileModal, setShowBuyTileModal] = useState(false);
  const [showPassedAlert, setShowPassedAlert] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [showChat, setShowChat] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [isShuffling, setIsShuffling] = useState(true);
  const [soundMuted, setSoundMuted] = useState(false);

  // Game over state
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<PlayerGameTurn | null>(null);
  const [didIWin, setDidIWin] = useState(false);

  // Current user ID (should come from authentication)
  const currentUserId = useRef(1); // TODO: Get from auth context

  // Board layout for complex boards
  const boardLayout = firstTile
    ? gameService.buildDesktopBoard(board, firstTile)
    : { leftTiles: [], centerTiles: board, rightTiles: [], centerIndex: -1 };

  // Connect to WebSocket
  useEffect(() => {
    // Use wallet address as token, or a test token if not connected
    const token = account?.address || `test-player-${Date.now()}`;

    websocketService
      .connect(BACKEND_URL, token || undefined)
      .then(() => {
        console.log('[DominoGame] Connected to server');

        // Join room if roomId provided
        if (roomId) {
          gameWebSocket.joinRoom(roomId);
        }

        // Request initial game state
        gameWebSocket.requestGameState();
      })
      .catch((error) => {
        console.error('[DominoGame] Failed to connect:', error);
        alert('Falha ao conectar ao servidor. Tente novamente.');
        navigate('/games');
      });

    // Cleanup on unmount
    return () => {
      websocketService.disconnect();
    };
  }, [roomId, navigate]);

  // Listen for game state updates
  useEffect(() => {
    const unsubscribe = websocketService.onMessage<GameStateUpdate>(
      TopicsEnum.GAME_STATE_UPDATE,
      handleGameStateUpdate
    );

    return unsubscribe;
  }, []);

  // Listen for game over
  useEffect(() => {
    const unsubscribe = websocketService.onMessage<EndGame>(
      TopicsEnum.GAME_OVER,
      handleGameOver
    );

    return unsubscribe;
  }, []);

  // Listen for chat messages
  useEffect(() => {
    const unsubscribeHistory = websocketService.onMessage<any>(
      TopicsEnum.CHAT_HISTORY,
      (data) => {
        const messages = data.chatHistory.map((item: any) => {
          const player = JSON.parse(item.playerId);
          return {
            playerId: player.id,
            userName: player.name,
            message: item.message,
            timestamp: item.timestamp,
            roomId: roomId || '',
          };
        });
        setChatMessages(messages);
      }
    );

    const unsubscribeMessage = websocketService.onMessage<any>(
      TopicsEnum.RECEIVE_MESSAGE,
      (data) => {
        const player = JSON.parse(data.playerId);
        const message: ChatMessage = {
          playerId: player.id,
          userName: player.name,
          message: data.message,
          timestamp: data.timestamp,
          roomId: roomId || '',
        };

        setChatMessages((prev) => [...prev, message]);

        // Play sound and increment unread counter if chat is closed
        if (!showChat && player.id !== currentUserId.current) {
          gameService.playSound('message', soundMuted);
          setUnreadMessages((prev) => prev + 1);
        }
      }
    );

    // Request chat history
    gameWebSocket.getChatHistory();

    return () => {
      unsubscribeHistory();
      unsubscribeMessage();
    };
  }, [roomId, showChat, soundMuted]);

  // Hide shuffling animation after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsShuffling(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  // Handle game state update
  const handleGameStateUpdate = useCallback((state: GameStateUpdate) => {
    console.log('[DominoGame] Game state update:', state);

    // Update board
    setBoard(state.board);
    setBoardEnds(state.boardEnds);
    setDrawPileCount(state.drawPileCount);

    // Set first tile if not set
    if (!firstTile && state.primeiraPedraDoBoard) {
      setFirstTile(state.primeiraPedraDoBoard);
    }

    // Update current turn
    const turn: PlayerGameTurn = JSON.parse(state.currentTurn);
    setCurrentTurn(turn);
    setIsMyTurn(turn.id === currentUserId.current);

    // Update my tiles with availability
    const updatedTiles = gameService.updateTilesAvailability(state.hands, state.boardEnds);
    setMyTiles(updatedTiles);

    // Update players
    const playersList: PlayerInfoType[] = state.players.map((p) => {
      const playerData = JSON.parse(p.name);
      return {
        id: playerData.id,
        name: playerData.name,
        position: p.position,
        tilesCount: p.qtdPdras,
        isMyTurn: turn.id === playerData.id,
        borderColor: getPlayerBorderColor(p.position),
      };
    });

    // Sort players so current user is first
    const currentPlayerIndex = playersList.findIndex((p) => p.id === currentUserId.current);
    if (currentPlayerIndex > 0) {
      const reordered = [
        ...playersList.slice(currentPlayerIndex),
        ...playersList.slice(0, currentPlayerIndex),
      ];
      setPlayers(reordered);
    } else {
      setPlayers(playersList);
    }

    // Update bet amounts
    if (state.betAmount) setBetAmount(state.betAmount);
    if (state.betTotal) setBetTotal(state.betTotal);

    // Check if must buy or pass
    if (turn.id === currentUserId.current && state.board.length > 0) {
      const hasValidMoves = gameService.hasValidMoves(updatedTiles, state.boardEnds);

      if (!hasValidMoves) {
        if (state.drawPileCount > 0) {
          // Must buy tiles
          setShowBuyTileModal(true);
        } else {
          // Must pass turn automatically
          setTimeout(() => {
            setShowPassedAlert(true);
            setTimeout(() => {
              setShowPassedAlert(false);
              gameWebSocket.passTurn();
            }, 3000);
          }, 1000);
        }
      }
    }

    // Clear selected tile
    setSelectedTileIndex(null);
    setShowBuyTileModal(false);
  }, [firstTile, soundMuted]);

  // Handle game over
  const handleGameOver = useCallback((data: EndGame) => {
    console.log('[DominoGame] Game over:', data);

    const winnerData: PlayerGameTurn = JSON.parse(data.winner);
    setWinner(winnerData);
    setGameOver(true);

    const iWon = winnerData.id === currentUserId.current;
    setDidIWin(iWon);

    // Play sound
    if (iWon) {
      gameService.playSound('win', soundMuted);
    } else {
      gameService.playSound('lose', soundMuted);
    }
  }, [soundMuted]);

  // Handle tile selection
  const handleTileClick = (tile: Tile, index: number) => {
    if (!isMyTurn || !tile.available) return;

    // If first tile (6-6), play immediately
    if (tile.left === 6 && tile.right === 6 && board.length === 0) {
      gameWebSocket.playTile(tile, 'left');
      gameService.playSound('tile_played', soundMuted);
      return;
    }

    // Select tile
    setSelectedTileIndex(index);
  };

  // Handle play tile on board side
  const handlePlayTile = (side: 'left' | 'right') => {
    if (selectedTileIndex === null) return;

    const tile = myTiles[selectedTileIndex];
    gameWebSocket.playTile(tile, side);
    gameService.playSound('tile_played', soundMuted);
    setSelectedTileIndex(null);
  };

  // Handle buy tile
  const handleBuyTile = () => {
    gameWebSocket.buyTile();
    setShowBuyTileModal(false);
  };

  // Handle pass turn
  const handlePassTurn = () => {
    gameWebSocket.passTurn();
  };

  // Handle leave game
  const handleLeaveGame = () => {
    if (confirm('Tem certeza que deseja sair do jogo?')) {
      gameWebSocket.leaveMatch();
      navigate('/games');
    }
  };

  // Handle send chat message
  const handleSendChatMessage = (message: string) => {
    gameWebSocket.sendChatMessage(roomId || '', message);
  };

  // Handle play again
  const handlePlayAgain = () => {
    gameWebSocket.leaveMatch();
    navigate('/bet-game');
  };

  // Handle exit to lobby
  const handleExitToLobby = () => {
    gameWebSocket.leaveMatch();
    navigate('/games');
  };

  // Get player border color by position
  const getPlayerBorderColor = (position: number): string => {
    const colors = ['#fff', '#0DC5EE', '#E51648', '#F1A40D'];
    return colors[position] || '#fff';
  };

  // Can play left or right
  const canPlayLeft = selectedTileIndex !== null && boardEnds
    ? gameService.canPlayTile(myTiles[selectedTileIndex], boardEnds).left
    : false;

  const canPlayRight = selectedTileIndex !== null && boardEnds
    ? gameService.canPlayTile(myTiles[selectedTileIndex], boardEnds).right
    : false;

  // Can pass turn
  const canPass = isMyTurn && !gameService.hasValidMoves(myTiles, boardEnds) && drawPileCount === 0;

  if (isShuffling) {
    return (
      <div className="domino-game domino-game--loading">
        <div className="domino-game__shuffle">
          <h2>Embaralhando peças...</h2>
          {/* You can add a shuffle GIF here */}
        </div>
      </div>
    );
  }

  return (
    <div className="domino-game">
      {/* Header */}
      <div className="domino-game__header">
        <div className="domino-game__bet-info">
          {betAmount > 0 && (
            <>
              <div className="domino-game__bet-item">
                <span>Aposta:</span>
                <strong>${betAmount.toFixed(2)}</strong>
              </div>
              <div className="domino-game__bet-item">
                <span>Montante:</span>
                <strong>${betTotal.toFixed(2)}</strong>
              </div>
            </>
          )}
        </div>
        <div className="domino-game__actions">
          <button className="domino-game__icon-button" onClick={() => setShowChat(!showChat)}>
            💬
            {unreadMessages > 0 && (
              <span className="domino-game__badge">{unreadMessages}</span>
            )}
          </button>
          <button className="domino-game__icon-button" onClick={() => setSoundMuted(!soundMuted)}>
            {soundMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>

      {/* Main game area */}
      <div className="domino-game__main">
        {/* Opponent players */}
        <div className="domino-game__opponents">
          {players.slice(1).map((player) => (
            <div key={player.id} className="domino-game__opponent">
              <PlayerInfo player={player} size="small" />
              <div className="domino-game__opponent-tiles">
                {Array.from({ length: player.tilesCount }).map((_, i) => (
                  <DominoTile
                    key={i}
                    tile={{ left: 0, right: 0 }}
                    size="small"
                    className="domino-tile--facedown"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Game board */}
        <div className="domino-game__board-container">
          {showBuyTileModal && (
            <div className="domino-game__modal">
              <div className="domino-game__modal-content">
                <h3>Compre uma peça!</h3>
                <p>Você não possui peças para jogar.</p>
                <div className="domino-game__buy-tiles">
                  {Array.from({ length: Math.min(drawPileCount, 5) }).map((_, i) => (
                    <DominoTile
                      key={i}
                      tile={{ left: 0, right: 0 }}
                      size="small"
                      className="domino-tile--facedown"
                      onClick={handleBuyTile}
                    />
                  ))}
                </div>
                {drawPileCount === 0 && <p>Você passará a vez automaticamente.</p>}
              </div>
            </div>
          )}

          {showPassedAlert && (
            <div className="domino-game__alert">
              <span>⚠️</span>
              <p>Sua vez passou automaticamente porque você não tem peças para encaixar.</p>
            </div>
          )}

          <GameBoard
            board={board}
            centerTiles={boardLayout.centerTiles}
            leftTiles={boardLayout.leftTiles}
            rightTiles={boardLayout.rightTiles}
            leftPlusTile={boardLayout.leftPlusTile}
            rightPlusTile={boardLayout.rightPlusTile}
            canPlayLeft={canPlayLeft}
            canPlayRight={canPlayRight}
            onPlayLeft={() => handlePlayTile('left')}
            onPlayRight={() => handlePlayTile('right')}
            centerIndex={boardLayout.centerIndex}
          />
        </div>

        {/* Current player */}
        <div className="domino-game__player">
          <div className="domino-game__player-info">
            {players[0] && <PlayerInfo player={players[0]} />}
            {isMyTurn && <GameTimer duration={TIMER_DURATION} isActive={isMyTurn} />}
          </div>
          <PlayerHand
            tiles={myTiles}
            selectedTileIndex={selectedTileIndex}
            onTileClick={handleTileClick}
            isMyTurn={isMyTurn}
          />
        </div>

        {/* Controls */}
        <GameControls
          canBuyTile={!gameService.hasValidMoves(myTiles, boardEnds)}
          canPass={canPass}
          drawPileCount={drawPileCount}
          onBuyTile={handleBuyTile}
          onPass={handlePassTurn}
          onLeave={handleLeaveGame}
          isMyTurn={isMyTurn}
        />
      </div>

      {/* Chat sidebar */}
      {showChat && (
        <div className="domino-game__chat-sidebar">
          <GameChat
            messages={chatMessages}
            currentUserId={currentUserId.current}
            onSendMessage={handleSendChatMessage}
            onClose={() => {
              setShowChat(false);
              setUnreadMessages(0);
            }}
          />
        </div>
      )}

      {/* Game over modals */}
      {gameOver && didIWin && (
        <GameWinModal
          betAmount={betAmount}
          betTotal={betTotal}
          onPlayAgain={handlePlayAgain}
          onExit={handleExitToLobby}
        />
      )}

      {gameOver && !didIWin && winner && (
        <GameOverModal
          winnerName={winner.name}
          betAmount={betAmount}
          onPlayAgain={handlePlayAgain}
          onExit={handleExitToLobby}
        />
      )}
    </div>
  );
};

export default DominoGame;
