import { SuiClient } from '@mysten/sui/client';
import { SessionManager } from '../src/session';
import { AssetSpawner } from '../src/spawner';
import { GameStateSync } from '../src/sync';

async function main() {
    // 1. Setup Client
    const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

    // 2. Initialize Session
    // In a real game, 'adminKey' would be the backend's key, or the player's main wallet signing for the session
    console.log('Initializing Session...');
    const session = new SessionManager(client);
    console.log('Session Wallet Address:', session.sessionAddress);

    // 3. Setup Spawner (Example config)
    const spawner = new AssetSpawner(client, {
        packageId: '0x123...',
        module: 'hero',
        function: 'mint_hero',
        adminCapId: '0xAdminCap...'
    });

    // 4. Spawn a Hero (Transaction Builder)
    console.log('Building Spawn Transaction...');
    const tx = spawner.spawn(session.sessionAddress, {
        name: 'SuiWarrior',
        class: 'Paladin',
        level: '1'
    });
    // In a real flow, this TX would be signed by the Admin or Main Wallet
    // await client.signAndExecuteTransactionBlock(...) 
    console.log('Spawn TX created (mock).');

    // 5. Sync Game State
    const sync = new GameStateSync(client);

    sync.subscribe('0x123...::hero::LevelUpEvent', (event) => {
        console.log('EVENT: Hero Leveled Up!', event.parsedJson);
    });

    console.log('Starting Event Polling...');
    // sync.startPolling('0x123...'); 

    // Keep alive for demo
    // setInterval(() => {}, 1000);
}

main().catch(console.error);
