# 🎲 Domino Web3 Frontend

Frontend React para o jogo de dominó Web3 na blockchain Sui.

## 🚀 Stack Tecnológica

- **React 18** + **TypeScript**
- **Vite** - Build tool rápido
- **@mysten/dapp-kit** - Integração com Sui blockchain
- **@mysten/sui.js** - SDK Sui
- **@tanstack/react-query** - Estado assíncrono
- **Socket.IO Client** - WebSocket para gameplay em tempo real

## 📦 Instalação

```bash
npm install
```

## 🔧 Configuração

O arquivo `src/config/sui.ts` contém as configurações:

```typescript
export const PACKAGE_ID = '0xed1d2577...';
export const GAME_REGISTRY_ID = '0xae6ddce8...';
export const BACKEND_URL = 'http://localhost:3004';
```

## 🎮 Uso

### Desenvolvimento

```bash
npm run dev
```

Acesse: **http://localhost:5173/**

### Build para Produção

```bash
npm run build
npm run preview
```

## 🏗️ Estrutura do Projeto

```
src/
├── components/
│   ├── Header.tsx          # Cabeçalho com wallet connection
│   ├── Header.css
│   ├── GameLobby.tsx       # Lobby para criar jogos Web3
│   └── GameLobby.css
├── config/
│   └── sui.ts              # Configurações da blockchain
├── App.tsx                 # App principal com providers
├── App.css
└── main.tsx               # Entry point
```

## 🔌 Componentes Principais

### Header

- Botão de conexão com Sui Wallet
- Exibe saldo de SUI do jogador
- Exibe quantidade de NFTs conquistados

### GameLobby

- Formulário para criar jogo Web3
  - Valor da aposta em SUI
  - Número máximo de jogadores (2-4)
- Integração com backend via API REST
- Link para Sui Explorer

## 🔐 Wallets Suportadas

- Sui Wallet (oficial)
- Suiet Wallet
- Ethos Wallet
- Glass Wallet

## 📱 Como Usar

1. **Conectar Wallet** → Clique em "Connect Wallet"
2. **Criar Jogo** → Defina aposta e jogadores
3. **Ver Transação** → Link para Sui Explorer

## 🔮 Roadmap

- [x] Wallet connection
- [x] Criar jogo Web3
- [ ] Galeria de NFTs
- [ ] Gameplay com WebSocket
- [ ] Matchmaking

## 📚 Recursos

- [Sui Docs](https://docs.sui.io/)
- [dApp Kit](https://sdk.mystenlabs.com/dapp-kit)
- [Vite](https://vitejs.dev/)

---

**Desenvolvido com ❤️ usando Sui blockchain**
