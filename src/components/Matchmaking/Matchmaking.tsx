/**
 * Matchmaking Component
 * Sistema de emparelhamento automático de jogadores
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrentAccount } from '@mysten/dapp-kit';
import websocketService from '../../services/websocket.service';
import './Matchmaking.css';

interface MatchmakingProps {
  onMatchFound?: (roomId: string) => void;
}

export const Matchmaking: React.FC<MatchmakingProps> = ({ onMatchFound }) => {
  const account = useCurrentAccount();
  const navigate = useNavigate();

  const [betAmount, setBetAmount] = useState(0.01);
  const [minPlayers, setMinPlayers] = useState(2);
  const [withBot, setWithBot] = useState(false);
  const [botDifficulty, setBotDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [gameType, setGameType] = useState<'WEB3' | 'DEMO'>('DEMO');
  const [isSearching, setIsSearching] = useState(false);
  const [queueTime, setQueueTime] = useState(0);

  // Timer para mostrar tempo na fila
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSearching) {
      interval = setInterval(() => {
        setQueueTime((prev) => prev + 1);
      }, 1000);
    } else {
      setQueueTime(0);
    }
    return () => clearInterval(interval);
  }, [isSearching]);

  // Estado de conexão
  const [isConnected, setIsConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  // Conectar ao WebSocket na montagem do componente
  useEffect(() => {
    const token = account?.address || `test-player-${Date.now()}`;

    const connectAndSetupListeners = async () => {
      // Verificar se já está conectado
      if (websocketService.isConnected()) {
        setIsConnected(true);
        console.log('[Matchmaking] Already connected to WebSocket');
      } else {
        try {
          setConnecting(true);
          console.log('[Matchmaking] Connecting to WebSocket...');
          await websocketService.connect('http://localhost:3004', token);
          setIsConnected(true);
          setConnecting(false);
          console.log('[Matchmaking] Connected to WebSocket');
        } catch (error) {
          console.error('[Matchmaking] Failed to connect:', error);
          setConnecting(false);
          setIsConnected(false);
        }
      }

      // Configurar listener de partida encontrada
      const handleMatchFound = (data: any) => {
        console.log('[Matchmaking] Match found:', data);
        setIsSearching(false);

        if (data.roomId) {
          if (onMatchFound) {
            onMatchFound(data.roomId);
          } else {
            navigate(`/game/${data.roomId}`);
          }
        }
      };

      const unsubscribe = websocketService.onMessage('match_found', handleMatchFound);
      return unsubscribe;
    };

    const cleanupPromise = connectAndSetupListeners();

    return () => {
      cleanupPromise.then((unsubscribe) => {
        if (unsubscribe) unsubscribe();
      });
    };
  }, [navigate, onMatchFound, account]);

  const handleJoinQueue = () => {
    if (!account && gameType === 'WEB3') {
      alert('Conecte sua carteira para jogar no modo Web3');
      return;
    }

    if (connecting) {
      alert('Conectando ao servidor... Aguarde alguns segundos.');
      return;
    }

    if (!isConnected) {
      alert('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
      return;
    }

    setIsSearching(true);
    setQueueTime(0);

    // Entrar na fila de matchmaking
    websocketService.sendMessage('join_matchmaking', {
      betAmount,
      minPlayers,
      isBot: withBot,
      type: gameType,
      botDifficulty,
    });

    console.log('[Matchmaking] Joined queue:', {
      betAmount,
      minPlayers,
      withBot,
      gameType,
      botDifficulty,
    });
  };

  const handleLeaveQueue = () => {
    setIsSearching(false);
    setQueueTime(0);
    websocketService.sendMessage('leave_matchmaking', {});
    console.log('[Matchmaking] Left queue');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="matchmaking-container">
      <h2>🎮 Matchmaking</h2>
      <p className="subtitle">Encontre jogadores ou jogue contra bots</p>

      {/* Status de conexão */}
      <div style={{
        padding: '8px 16px',
        borderRadius: '8px',
        marginBottom: '20px',
        background: isConnected ? '#d1fae5' : (connecting ? '#fef3c7' : '#fee2e2'),
        border: `2px solid ${isConnected ? '#10b981' : (connecting ? '#f59e0b' : '#ef4444')}`,
        textAlign: 'center',
        fontSize: '14px',
        fontWeight: '600'
      }}>
        {connecting ? '🔄 Conectando ao servidor...' : (
          isConnected ? '✅ Conectado ao servidor' : '❌ Servidor desconectado'
        )}
      </div>

      {!isSearching ? (
        <div className="matchmaking-config">
          {/* Tipo de Jogo */}
          <div className="form-group">
            <label>Tipo de Jogo</label>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="gameType"
                  value="DEMO"
                  checked={gameType === 'DEMO'}
                  onChange={(e) => setGameType(e.target.value as 'DEMO')}
                />
                <span>🎲 Demo (Grátis)</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="gameType"
                  value="WEB3"
                  checked={gameType === 'WEB3'}
                  onChange={(e) => setGameType(e.target.value as 'WEB3')}
                  disabled={!account}
                />
                <span>💎 Web3 (com apostas)</span>
              </label>
            </div>
          </div>

          {/* Valor da Aposta (apenas Web3) */}
          {gameType === 'WEB3' && (
            <div className="form-group">
              <label htmlFor="bet-amount">Valor da Aposta (SUI)</label>
              <input
                id="bet-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={betAmount}
                onChange={(e) => setBetAmount(parseFloat(e.target.value))}
              />
            </div>
          )}

          {/* Número de Jogadores */}
          <div className="form-group">
            <label htmlFor="min-players">Número de Jogadores</label>
            <select
              id="min-players"
              value={minPlayers}
              onChange={(e) => setMinPlayers(Number(e.target.value))}
            >
              <option value={2}>2 Jogadores</option>
              <option value={3}>3 Jogadores</option>
              <option value={4}>4 Jogadores</option>
            </select>
          </div>

          {/* Jogar com Bot */}
          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={withBot}
                onChange={(e) => setWithBot(e.target.checked)}
              />
              <span>🤖 Completar com Bots (iniciar imediatamente)</span>
            </label>
          </div>

          {/* Dificuldade do Bot */}
          {withBot && (
            <div className="form-group">
              <label htmlFor="bot-difficulty">Dificuldade do Bot</label>
              <select
                id="bot-difficulty"
                value={botDifficulty}
                onChange={(e) => setBotDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              >
                <option value="easy">😊 Fácil</option>
                <option value="medium">😐 Médio</option>
                <option value="hard">😈 Difícil</option>
              </select>
            </div>
          )}

          <button
            className="btn-primary btn-large"
            onClick={handleJoinQueue}
            disabled={!isConnected || connecting}
          >
            {connecting ? '🔄 Conectando...' : '🔍 Procurar Partida'}
          </button>

          {gameType === 'WEB3' && !account && (
            <p className="warning">⚠️ Conecte sua carteira para jogar no modo Web3</p>
          )}
        </div>
      ) : (
        <div className="searching-state">
          <div className="spinner"></div>
          <h3>Procurando jogadores...</h3>
          <p className="queue-time">Tempo na fila: {formatTime(queueTime)}</p>

          <div className="search-info">
            <div className="info-item">
              <span className="label">Tipo:</span>
              <span className="value">{gameType === 'WEB3' ? '💎 Web3' : '🎲 Demo'}</span>
            </div>
            {gameType === 'WEB3' && (
              <div className="info-item">
                <span className="label">Aposta:</span>
                <span className="value">{betAmount} SUI</span>
              </div>
            )}
            <div className="info-item">
              <span className="label">Jogadores:</span>
              <span className="value">{minPlayers}</span>
            </div>
            {withBot && (
              <div className="info-item">
                <span className="label">Com Bots:</span>
                <span className="value">Sim ({botDifficulty})</span>
              </div>
            )}
          </div>

          <button
            className="btn-secondary"
            onClick={handleLeaveQueue}
          >
            ✕ Cancelar Busca
          </button>
        </div>
      )}
    </div>
  );
};
