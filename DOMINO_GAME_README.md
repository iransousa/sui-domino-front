# Jogo de Dominó - React TypeScript

Sistema completo de jogo de dominó online multiplayer com WebSocket em tempo real.

## 📁 Estrutura do Projeto

```
domino-frontend/
├── src/
│   ├── components/
│   │   └── Game/
│   │       ├── DominoGame.tsx          # Componente principal do jogo
│   │       ├── DominoGame.css
│   │       ├── DominoTile.tsx          # Peça de dominó
│   │       ├── DominoTile.css
│   │       ├── GameBoard.tsx           # Tabuleiro do jogo
│   │       ├── GameBoard.css
│   │       ├── PlayerHand.tsx          # Mão do jogador
│   │       ├── PlayerHand.css
│   │       ├── PlayerInfo.tsx          # Info dos jogadores
│   │       ├── PlayerInfo.css
│   │       ├── GameChat.tsx            # Chat em tempo real
│   │       ├── GameChat.css
│   │       ├── GameTimer.tsx           # Timer do turno
│   │       ├── GameTimer.css
│   │       ├── GameControls.tsx        # Controles do jogo
│   │       ├── GameControls.css
│   │       ├── GameWinModal.tsx        # Modal de vitória
│   │       ├── GameOverModal.tsx       # Modal de derrota
│   │       ├── GameModal.css
│   │       └── index.ts
│   ├── services/
│   │   ├── websocket.service.ts       # Serviço WebSocket (Socket.IO)
│   │   └── game.service.ts            # Lógica do jogo
│   └── types/
│       └── game.types.ts              # Tipos TypeScript
```

## 🚀 Funcionalidades Implementadas

### ✅ Conexão WebSocket
- Conexão automática com backend NestJS
- Reconexão automática em caso de falha
- Sistema de eventos em tempo real

### ✅ Mecânicas do Jogo
- Distribuição automática de peças
- Validação de jogadas (apenas peças válidas)
- Compra de peças do monte
- Passar a vez quando não há jogadas válidas
- Detecção automática de fim de jogo
- Sistema de pontuação e apostas

### ✅ Interface do Usuário
- **Peças de Dominó**: Renderização visual com pontos coloridos (0-6)
- **Tabuleiro Dinâmico**: Layout adaptativo para boards pequenos e grandes
- **Mão do Jogador**: Visualização das suas peças com indicação de disponibilidade
- **Informações dos Jogadores**: Avatar, nome, quantidade de peças
- **Timer Visual**: Countdown circular de 30 segundos por turno
- **Controles**: Botões para comprar, passar e sair
- **Animações**: Transições suaves e feedback visual

### ✅ Chat em Tempo Real
- Envio e recebimento de mensagens
- Histórico de chat persistente
- Indicador de mensagens não lidas
- Toggle para ativar/desativar
- Cores diferentes para cada jogador

### ✅ Sistema de Sons
- Som ao jogar peça
- Som ao receber mensagem
- Som de vitória
- Som de derrota
- Opção para mutar todos os sons

### ✅ Modais de Fim de Jogo
- **Vitória**: Exibe prêmio ganho e link para transação blockchain
- **Derrota**: Mostra nome do vencedor e valor perdido
- Opções: Jogar novamente ou voltar ao lobby

### ✅ Responsividade
- Layout adaptado para desktop (1920px+)
- Layout otimizado para tablet (768px-1024px)
- Layout mobile-first (< 768px)
- Componentes ajustam tamanho automaticamente

## 🔧 Instalação

### 1. Instalar Dependências

```bash
cd domino-frontend
npm install socket.io-client react-router-dom
npm install --save-dev @types/react-router-dom
```

### 2. Configurar Backend

Certifique-se de que o backend NestJS está rodando em `http://localhost:3000` ou ajuste a URL em `DominoGame.tsx`:

```typescript
const BACKEND_URL = 'http://localhost:3000'; // Ajustar se necessário
```

### 3. Configurar Rotas

Adicione a rota do jogo no seu arquivo de rotas principal:

```tsx
// App.tsx ou routes/index.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DominoGame } from './components/Game';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Outras rotas */}
        <Route path="/game/:roomId" element={<DominoGame />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### 4. Adicionar Sons (Opcional)

Crie a pasta `public/assets/sounds/` e adicione os arquivos de áudio:
- `pedra_jogada.mp3` - Som ao jogar uma peça
- `message_received.mp3` - Som ao receber mensagem
- `sound-win.mp3` - Som de vitória
- `sound-down.mp3` - Som de derrota
- `embaralhando.mp3` - Som ao embaralhar (opcional)

## 🎮 Como Usar

### 1. Iniciar o Jogo

O jogador entra em uma sala através da URL:
```
http://localhost:5173/game/ROOM_ID
```

### 2. Controles do Jogo

**Jogar uma Peça:**
1. Clique na peça desejada (apenas peças disponíveis são clicáveis)
2. Clique no botão "← Jogar" ou "Jogar →" no tabuleiro

**Comprar Peça:**
- Clique no botão "Comprar" quando não tiver jogadas válidas
- Um modal aparecerá com as peças disponíveis

**Passar a Vez:**
- Clique em "Passar" quando não houver jogadas válidas e não houver peças no monte
- O jogo passa automaticamente se necessário

**Sair do Jogo:**
- Clique em "Sair" no canto superior

**Chat:**
- Clique no ícone 💬 para abrir/fechar o chat
- Digite sua mensagem e pressione Enter ou clique em "Enviar"

## 📡 WebSocket Events

### Events que o Cliente ESCUTA (Listen):

| Event | Descrição | Payload |
|-------|-----------|---------|
| `game_state_update` | Atualização do estado do jogo | `GameStateUpdate` |
| `game_over` | Fim do jogo | `EndGame` |
| `receive_message` | Nova mensagem no chat | `ChatMessage` |
| `get_chat_history` | Histórico de mensagens | `ChatHistory` |
| `connect` | Conexão estabelecida | - |
| `disconnect` | Desconectado | - |
| `error` | Erro no servidor | `Error` |

### Events que o Cliente EMITE (Emit):

| Event | Descrição | Payload |
|-------|-----------|---------|
| `request_game_state` | Solicita estado do jogo | `{}` |
| `play_tile` | Jogar uma peça | `{ tile: Tile, side: 'left' \| 'right' }` |
| `buy_tile` | Comprar peça do monte | `{}` |
| `pass_turn` | Passar a vez | `{}` |
| `send_message` | Enviar mensagem no chat | `{ roomId: string, message: string }` |
| `leave_match_making` | Sair da partida | `{}` |
| `join_room` | Entrar em uma sala | `{ roomId: string }` |

## 🎨 Customização

### Cores dos Pontos das Peças

Edite o `colorMap` em `DominoTile.tsx`:

```typescript
const colorMap: Record<number, string> = {
  0: 'transparent',
  1: '#006FFF', // Azul
  2: '#00BE33', // Verde
  3: '#FF1400', // Vermelho
  4: '#777771', // Cinza
  5: '#006FFF', // Azul
  6: '#FFBE00', // Amarelo
};
```

### Cores dos Jogadores

Edite `getPlayerBorderColor` em `DominoGame.tsx`:

```typescript
const getPlayerBorderColor = (position: number): string => {
  const colors = ['#fff', '#0DC5EE', '#E51648', '#F1A40D'];
  return colors[position] || '#fff';
};
```

### Duração do Timer

Ajuste `TIMER_DURATION` em `DominoGame.tsx`:

```typescript
const TIMER_DURATION = 30; // segundos
```

## 🔍 Estrutura de Dados

### Tile (Peça)
```typescript
interface Tile {
  left: number;      // Valor da esquerda (0-6)
  right: number;     // Valor da direita (0-6)
  available?: boolean; // Pode ser jogada?
}
```

### GameState
```typescript
interface GameStateUpdate {
  betAmount: number;
  betTotal: number;
  board: Tile[];
  boardEnds: Tile;
  currentTurn: string; // JSON
  hands: Tile[];
  players: Player[];
  roomId: string;
  drawPileCount: number;
  primeiraPedraDoBoard: Tile;
}
```

### Player
```typescript
interface PlayerInfo {
  id: number;
  name: string;
  position: number;
  tilesCount: number;
  isMyTurn: boolean;
  avatar?: string;
  borderColor?: string;
}
```

## 🐛 Debug e Logs

O sistema possui logs detalhados no console:

```
[WebSocket] Connected to server
[WebSocket] Listening to game_state_update
[DominoGame] Game state update: {...}
[WebSocket] Sending play_tile: {...}
```

Para ativar logs adicionais, procure por `console.log` nos arquivos de serviço.

## 📱 Responsividade

### Desktop (> 1024px)
- Layout completo com tabuleiro expandido
- Chat em sidebar lateral
- Peças de tamanho normal

### Tablet (768px - 1024px)
- Layout otimizado
- Chat em overlay
- Peças de tamanho médio

### Mobile (< 768px)
- Layout compacto
- Chat em fullscreen
- Peças menores
- Controles simplificados

## 🔐 Autenticação

O sistema está preparado para autenticação JWT:

```typescript
// Em DominoGame.tsx
const token = localStorage.getItem('authToken');

// O WebSocket service automaticamente envia o token
websocketService.connect(BACKEND_URL, token);
```

**TODO**: Integrar com contexto de autenticação da aplicação.

## 🎯 Próximos Passos

### Melhorias Sugeridas:
1. [ ] Adicionar sistema de ranking
2. [ ] Implementar modo de jogo privado (sala com senha)
3. [ ] Adicionar emojis e reações rápidas
4. [ ] Implementar modo espectador
5. [ ] Adicionar tutorial interativo
6. [ ] Salvar estatísticas do jogador
7. [ ] Adicionar conquistas/badges (NFTs)
8. [ ] Implementar modo torneio

### Integrações:
1. [ ] Integração completa com SUI blockchain
2. [ ] Sistema de carteira Web3
3. [ ] Marketplace de skins para peças
4. [ ] Sistema de apostas com SUI tokens

## 📚 Documentação Adicional

### Lógica do Board

O tabuleiro usa um algoritmo complexo para organizar as peças em múltiplas linhas quando o board fica muito grande:

- **Board simples** (≤ 9 peças): Todas as peças em uma linha
- **Board complexo** (> 9 peças): Sistema de 5 linhas com quebras automáticas

Veja `gameService.buildDesktopBoard()` e `gameService.buildMobileBoard()` para detalhes.

### Validação de Jogadas

A validação é feita em dois lugares:

1. **Cliente** (UI feedback): `gameService.canPlayTile()`
2. **Servidor** (autoridade): Backend valida todas as jogadas

Isso garante segurança enquanto mantém UI responsiva.

## 🤝 Contribuindo

Para adicionar novas funcionalidades:

1. Adicione tipos em `types/game.types.ts`
2. Crie componentes em `components/Game/`
3. Adicione lógica em `services/`
4. Atualize eventos WebSocket em `websocket.service.ts`

## 📄 Licença

Este projeto faz parte do sistema de jogos SUI Domino.

---

**Desenvolvido com base na implementação Angular original**
Conversão para React TypeScript com melhorias e otimizações.
