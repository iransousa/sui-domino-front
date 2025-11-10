// src/components/Header.tsx
import {
  ConnectButton,
  useCurrentAccount,
  useSuiClient,
} from '@mysten/dapp-kit';
import { useState, useEffect } from 'react';
import { BACKEND_URL } from '../config/sui';
import './Header.css';

export function Header() {
  const account = useCurrentAccount();
  const client = useSuiClient();
  const [balance, setBalance] = useState<string>('0');
  const [nftCount, setNFTCount] = useState<number>(0);

  useEffect(() => {
    if (account?.address) {
      // Fetch SUI balance
      client.getBalance({ owner: account.address }).then((bal) => {
        const suiBalance = (Number(bal.totalBalance) / 1_000_000_000).toFixed(4);
        setBalance(suiBalance);
      });

      // Fetch NFT count
      fetch(`${BACKEND_URL}/blockchain/nft/player/${account.address}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setNFTCount(data.count);
          }
        })
        .catch(console.error);
    }
  }, [account, client]);

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <h1>🎲 Domino Web3</h1>
        </div>

        <div className="header-actions">
          {account && (
            <div className="wallet-info">
              <div className="balance">
                <span className="label">Balance:</span>
                <span className="value">{balance} SUI</span>
              </div>
              <div className="nfts">
                <span className="label">NFTs:</span>
                <span className="value">{nftCount}</span>
              </div>
            </div>
          )}
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
