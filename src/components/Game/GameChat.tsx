/**
 * GameChat Component
 * Real-time chat for players during the game
 */

import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage } from '../../types/game.types';
import './GameChat.css';

interface GameChatProps {
  messages: ChatMessage[];
  currentUserId: number;
  onSendMessage: (message: string) => void;
  onClose?: () => void;
}

const GameChat: React.FC<GameChatProps> = ({
  messages,
  currentUserId,
  onSendMessage,
  onClose,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || !isEnabled) return;

    onSendMessage(inputValue.trim());
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Color assignment for different players
  const getPlayerColor = (playerId: number): string => {
    const colors = ['#0DC5EE', '#F1A40D', '#E51648', '#00BE33'];
    // Use a simple hash to assign consistent colors
    const colorIndex = Math.abs(playerId) % colors.length;
    return colors[colorIndex];
  };

  const formatTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="game-chat">
      <div className="game-chat__header">
        <h3>Chat</h3>
        <div className="game-chat__controls">
          <label className="game-chat__toggle">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
            />
            <span>{isEnabled ? 'Ativado' : 'Desativado'}</span>
          </label>
          {onClose && (
            <button className="game-chat__close" onClick={onClose}>
              ×
            </button>
          )}
        </div>
      </div>

      <div className="game-chat__messages">
        {messages.map((msg, index) => {
          const isOwnMessage = msg.playerId === currentUserId;
          const playerColor = getPlayerColor(msg.playerId);

          return (
            <div
              key={index}
              className={`game-chat__message ${
                isOwnMessage ? 'game-chat__message--own' : ''
              }`}
            >
              {!isOwnMessage && (
                <div
                  className="game-chat__message-author"
                  style={{ color: playerColor }}
                >
                  {msg.userName || 'Jogador'}
                </div>
              )}
              <div className="game-chat__message-content">
                <span className="game-chat__message-text">{msg.message}</span>
                <span className="game-chat__message-time">
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {isEnabled && (
        <div className="game-chat__input-container">
          <input
            ref={inputRef}
            type="text"
            className="game-chat__input"
            placeholder="Digite sua mensagem..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            maxLength={200}
          />
          <button
            className="game-chat__send"
            onClick={handleSend}
            disabled={!inputValue.trim()}
          >
            Enviar
          </button>
        </div>
      )}
    </div>
  );
};

export default GameChat;
