import { SuiClient } from '@mysten/sui/client';
import { SessionManager, AssetSpawner, GameStateSync } from '../../src'; // Import from local SDK
import { Transaction } from '@mysten/sui/transactions';

// API: Replace these after running `npm run deploy`
const PACKAGE_ID = process.env.GAME_PACKAGE_ID || '0x_REPLACE_WITH_PACKAGE_ID';
const GAME_ADMIN_CAP = process.env.GAME_ADMIN_CAP || '0x_REPLACE_WITH_ADMIN_CAP'; // Found in publish output

const MODULE = 'hero';

async function main() {
    console.log('--- SUI QUEST CLIENT ---');

    const client = new SuiClient({ url: 'https://fullnode.testnet.sui.io' });

    // 1. Account Setup (Session)
    // In a real app, we'd take a private key from env or wallet adapter 
    const session = new SessionManager(client);
    console.log(`Player Session Address: ${session.sessionAddress}`);
    console.log('Fund this address with Testnet SUI to play!');

    // 2. Listen to the Game
    const syncer = new GameStateSync(client);
    console.log(`\nSubscribing to events from package: ${PACKAGE_ID}...`);

    syncer.subscribe(`${PACKAGE_ID}::${MODULE}::AttackEvent`, (event) => {
        const data = event.parsedJson as any;
        console.log(`⚔️  Hero dealt ${data.damage_dealt} damage!`);
    });
    syncer.subscribe(`${PACKAGE_ID}::${MODULE}::LevelUpEvent`, (event) => {
        const data = event.parsedJson as any;
        console.log(`🎉 LEVEL UP! New Level: ${data.new_level}`);
    });

    console.log('Polling for events...');
    syncer.startPolling(PACKAGE_ID);

    // 3. Gameplay Loop (Simulation)
    if (PACKAGE_ID.startsWith('0x_REPLACE')) {
        console.warn('\n⚠️  Please deploy the contract first and set game package ID in client/index.ts');
        console.warn('Run: npm run deploy');
        return;
    }

    // Demo: Simulation of Action
    console.log('\n[Simulating "Slay Boar" Action...]');
    console.log('Note: This will fail if the session wallet has no gas or no Hero object.');

    // In a real game, you would find the Hero object ID owned by the session
    try {
        const heroes = await client.getOwnedObjects({
            owner: session.sessionAddress,
            options: { showType: true, showContent: true }
        });

        const heroObj = heroes.data.find(d => d.data?.type === `${PACKAGE_ID}::${MODULE}::Hero`);

        if (heroObj) {
            const heroId = heroObj.data?.objectId;
            console.log(`Found Hero: ${heroId}. Attempting to Slay Boar...`);

            const tx = new Transaction();
            tx.moveCall({
                target: `${PACKAGE_ID}::${MODULE}::slay_boar`,
                arguments: [tx.object(heroId!)]
            });
            const res = await session.executeSessionTx(tx);
            console.log('Action Executed! Digest:', res.digest);
        } else {
            console.log('No Hero found. You need to mint one first (requires Admin Cap or open minting).');
            // Mock minting call if we had one open
        }

    } catch (e) {
        console.error('Error during simulation:', e);
    }
}

main().catch(console.error);
