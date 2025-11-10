// src/config/sui.ts
import { getFullnodeUrl } from '@mysten/sui.js/client';
import { createNetworkConfig } from '@mysten/dapp-kit';

const { networkConfig, useNetworkVariable, useNetworkVariables } =
  createNetworkConfig({
    testnet: {
      url: getFullnodeUrl('testnet'),
    },
    mainnet: {
      url: getFullnodeUrl('mainnet'),
    },
  });

export { networkConfig, useNetworkVariable, useNetworkVariables };

// Contract IDs
export const PACKAGE_ID = '0xed1d257765b1bee2f834c5ed35a36ddf4d4f7b18eede72f99e2928cabbecaab0';
export const GAME_REGISTRY_ID = '0xae6ddce8c22e78a7634d3c7465f0eb3d81d46b849c4b27c4d18887abab2a9fc5';

// Backend API
export const BACKEND_URL = 'http://localhost:3004';
