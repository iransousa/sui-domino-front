// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { networkConfig } from './config/sui';
import { Header } from './components/Header';
import { GameLobby } from './components/GameLobby';
import { DominoGame } from './components/Game';
import { Matchmaking } from './components/Matchmaking';
import '@mysten/dapp-kit/dist/index.css';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="testnet">
        <WalletProvider autoConnect>
          <BrowserRouter>
            <div className="app">
              <Header />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<GameLobby />} />
                  <Route path="/matchmaking" element={<Matchmaking />} />
                  <Route path="/game/:roomId" element={<DominoGame />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}

export default App;
