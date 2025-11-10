// src/components/GameLobby.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { BACKEND_URL } from '../config/sui';
import './GameLobby.css';

interface GameRoom {
  offchainRoomId: string;
  onChainGameRoomId: string;
  txDigest: string;
  explorerUrl: string;
}

export function GameLobby() {
  const account = useCurrentAccount();
  const navigate = useNavigate();
  const [betAmount, setBetAmount] = useState('0.01');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [playWithBot, setPlayWithBot] = useState(true); // Default to playing with bot
  const [loading, setLoading] = useState(false);
  const [createdGame, setCreatedGame] = useState<GameRoom | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTestGame = () => {
    // Navigate to test game room
    navigate('/game/test-room-123');
  };

  const handleCreateGame = async () => {
    if (!account) {
      setError('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/blockchain/game/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creatorAddress: account.address,
          betAmount: parseFloat(betAmount),
          maxPlayers,
          withBot: playWithBot,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCreatedGame(data);
        setError(null);
        // Redirecionar automaticamente para o jogo
        setTimeout(() => {
          navigate(`/game/${data.offchainRoomId}`);
        }, 1000);
      } else {
        setError(data.error || 'Failed to create game');
      }
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="game-lobby">
      <div className="lobby-container">
        <h2>Create Web3 Game</h2>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            className="test-button"
            onClick={handleTestGame}
          >
            🎮 Test Game
          </button>

          <button
            className="matchmaking-button"
            onClick={() => navigate('/matchmaking')}
          >
            🔍 Matchmaking
          </button>
        </div>

        {!account ? (
          <div className="connect-prompt">
            <p>Connect your Sui wallet to create a game</p>
          </div>
        ) : (
          <div className="create-game-form">
            <div className="form-group">
              <label htmlFor="bet-amount">Bet Amount (SUI)</label>
              <input
                id="bet-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                disabled={loading}
                placeholder="0.01"
              />
            </div>

            <div className="form-group">
              <label htmlFor="max-players">Max Players</label>
              <select
                id="max-players"
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                disabled={loading}
              >
                <option value={2}>2 Players</option>
                <option value={3}>3 Players</option>
                <option value={4}>4 Players</option>
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                id="play-with-bot"
                type="checkbox"
                checked={playWithBot}
                onChange={(e) => setPlayWithBot(e.target.checked)}
                disabled={loading}
                style={{ width: 'auto', margin: 0 }}
              />
              <label htmlFor="play-with-bot" style={{ margin: 0, cursor: 'pointer' }}>
                🤖 Jogar contra Bot (para testar sozinho)
              </label>
            </div>

            <button
              className="create-button"
              onClick={handleCreateGame}
              disabled={loading}
            >
              {loading ? 'Creating Game...' : 'Create Game'}
            </button>

            {error && <div className="error-message">{error}</div>}

            {createdGame && (
              <div className="game-created">
                <h3>✅ Game Created Successfully!</h3>
                <div className="game-info">
                  <p>
                    <strong>Room ID:</strong> {createdGame.offchainRoomId}
                  </p>
                  <p>
                    <strong>On-Chain ID:</strong>{' '}
                    <span className="truncate">{createdGame.onChainGameRoomId}</span>
                  </p>
                  <p>
                    <a
                      href={createdGame.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="explorer-link"
                    >
                      View on Sui Explorer →
                    </a>
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
