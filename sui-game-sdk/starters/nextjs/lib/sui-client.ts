import { SuiClient } from '@mysten/sui/client';
import { SessionManager, AssetSpawner, GameStateSync } from 'sui-game-sdk';

// Configuration
export const PACKAGE_ID = process.env.NEXT_PUBLIC_PACKAGE_ID || '0x_REPLACE_WITH_PACKAGE_ID';
export const MODULE = 'hero';
export const RPC_URL = 'https://fullnode.testnet.sui.io';

// Initialize Sui Client
export const suiClient = new SuiClient({ url: RPC_URL });

// Initialize SDK Components
export const sessionManager = new SessionManager(suiClient);

export const assetSpawner = new AssetSpawner(suiClient, {
    packageId: PACKAGE_ID,
    module: MODULE,
    function: 'mint_hero',
    adminCapId: process.env.NEXT_PUBLIC_ADMIN_CAP || '0x_ADMIN_CAP'
});

export const gameStateSync = new GameStateSync(suiClient);
