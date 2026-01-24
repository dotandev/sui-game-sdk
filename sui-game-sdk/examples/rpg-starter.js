"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@mysten/sui/client");
const session_1 = require("../src/session");
const spawner_1 = require("../src/spawner");
const sync_1 = require("../src/sync");
async function main() {
    // 1. Setup Client
    const client = new client_1.SuiClient({ url: 'https://fullnode.testnet.sui.io' });
    // 2. Initialize Session
    // In a real game, 'adminKey' would be the backend's key, or the player's main wallet signing for the session
    console.log('Initializing Session...');
    const session = new session_1.SessionManager(client);
    console.log('Session Wallet Address:', session.sessionAddress);
    // 3. Setup Spawner (Example config)
    const spawner = new spawner_1.AssetSpawner(client, {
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
    const sync = new sync_1.GameStateSync(client);
    sync.subscribe('0x123...::hero::LevelUpEvent', (event) => {
        console.log('EVENT: Hero Leveled Up!', event.parsedJson);
    });
    console.log('Starting Event Polling...');
    // sync.startPolling('0x123...'); 
    // Keep alive for demo
    // setInterval(() => {}, 1000);
}
main().catch(console.error);
