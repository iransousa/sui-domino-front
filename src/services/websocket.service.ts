/**
 * WebSocket Service using Socket.IO
 * Manages real-time communication with the Domino game backend
 */

import { io, Socket } from 'socket.io-client';
import { TopicsEnum } from '../types/game.types';

class WebSocketService {
  private socket: Socket | null = null;
  private connected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private listeners: Map<string, Function[]> = new Map();

  /**
   * Connect to the WebSocket server
   */
  connect(url: string, token?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const options: any = {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: this.maxReconnectAttempts,
        };

        // Add authentication token if provided
        if (token) {
          options.query = { token };
          options.auth = { token };
          options.extraHeaders = {
            Authorization: `Bearer ${token}`,
          };
        }

        this.socket = io(url, options);

        this.socket.on('connect', () => {
          console.log('[WebSocket] Connected to server');
          this.connected = true;
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('disconnect', (reason) => {
          console.log('[WebSocket] Disconnected:', reason);
          this.connected = false;
        });

        this.socket.on('connect_error', (error) => {
          console.error('[WebSocket] Connection error:', error);
          this.reconnectAttempts++;

          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            reject(new Error('Failed to connect to WebSocket server'));
          }
        });

        this.socket.on('error', (error) => {
          console.error('[WebSocket] Error:', error);
        });

        // Re-register all listeners after reconnection
        this.socket.on('reconnect', () => {
          console.log('[WebSocket] Reconnected');
          this.reRegisterListeners();
        });

      } catch (error) {
        console.error('[WebSocket] Failed to initialize:', error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect from the WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      this.listeners.clear();
      console.log('[WebSocket] Disconnected manually');
    }
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.connected && this.socket !== null;
  }

  /**
   * Send a message to the server
   */
  sendMessage<T = any>(event: string, data: T): void {
    if (!this.socket || !this.connected) {
      console.error('[WebSocket] Cannot send message - not connected');
      return;
    }

    console.log(`[WebSocket] Sending ${event}:`, data);
    this.socket.emit(event, data);
  }

  /**
   * Listen for messages from the server
   */
  onMessage<T = any>(event: string, callback: (data: T) => void): () => void {
    if (!this.socket) {
      console.error('[WebSocket] Cannot listen - not connected');
      return () => {};
    }

    console.log(`[WebSocket] Listening to ${event}`);

    // Store listener for re-registration after reconnection
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);

    // Register the listener
    this.socket.on(event, callback);

    // Return unsubscribe function
    return () => {
      if (this.socket) {
        this.socket.off(event, callback);
      }

      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(callback);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      }
    };
  }

  /**
   * Listen for a message once
   */
  onMessageOnce<T = any>(event: string, callback: (data: T) => void): void {
    if (!this.socket) {
      console.error('[WebSocket] Cannot listen - not connected');
      return;
    }

    this.socket.once(event, callback);
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event?: string): void {
    if (!this.socket) return;

    if (event) {
      this.socket.off(event);
      this.listeners.delete(event);
    } else {
      this.socket.removeAllListeners();
      this.listeners.clear();
    }
  }

  /**
   * Re-register all listeners after reconnection
   */
  private reRegisterListeners(): void {
    if (!this.socket) return;

    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach((callback) => {
        this.socket!.on(event, callback);
      });
    });

    console.log('[WebSocket] Re-registered all listeners');
  }

  /**
   * Get socket ID
   */
  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

// Export singleton instance
export const websocketService = new WebSocketService();

// Export specific game methods for convenience
export const gameWebSocket = {
  /**
   * Request current game state
   */
  requestGameState(): void {
    websocketService.sendMessage(TopicsEnum.REQUEST_GAME_STATE, {});
  },

  /**
   * Play a tile
   */
  playTile(tile: any, side: 'left' | 'right'): void {
    websocketService.sendMessage(TopicsEnum.PLAY_TILE, { tile, side });
  },

  /**
   * Buy a tile from the draw pile
   */
  buyTile(): void {
    websocketService.sendMessage(TopicsEnum.BUY_TILE, {});
  },

  /**
   * Pass turn
   */
  passTurn(): void {
    websocketService.sendMessage(TopicsEnum.PASS_TURN, {});
  },

  /**
   * Send chat message
   */
  sendChatMessage(roomId: string, message: string): void {
    websocketService.sendMessage(TopicsEnum.SEND_MESSAGE, { roomId, message });
  },

  /**
   * Leave match/room
   */
  leaveMatch(): void {
    websocketService.sendMessage(TopicsEnum.LEAVE_MATCH_MAKING, {});
  },

  /**
   * Join a specific room
   */
  joinRoom(roomId: string): void {
    websocketService.sendMessage(TopicsEnum.JOIN_ROOM, { roomId });
  },

  /**
   * Get chat history
   */
  getChatHistory(): void {
    websocketService.sendMessage('get_chat_history', {});
  },
};

export default websocketService;
