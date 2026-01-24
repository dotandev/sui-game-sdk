# SUI Game SDK - TypeScript Starter

The reference implementation for the `sui-game-sdk`. This starter project demonstrates the full capabilities of the SDK including Session Management, Asset Spawning, and Game State Synchronization.

## 📦 Features
- **Session Manager**: Automated session key creation and management.
- **Asset Spawner**: Streamlined asset creation transactions.
- **Game State Sync**: Real-time event listening and object syncing.
- **Sui Quest**: A complete sample game logic (Mint Hero, Slay Boar).

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Deploy the Game Contract
This starter requires the `sui_quest` Move package to be published.
```bash
# Deploys the contract in 'move/' to Testnet (or localnet if configured)
npm run deploy
```
> **Important**: The deploy script will update `client/index.ts` automatically (or print the ID you need to set).

### 3. Run the Client
Start the game client simulation:
```bash
npm start
```

## 🎮 How it Works

### Session
The `SessionManager` creates a temporary wallet for the player.
```typescript
const session = new SessionManager(client);
console.log(session.sessionAddress); // fund this!
```

### Spawning
The `AssetSpawner` handles complex Move calls to create assets.
```typescript
// (Conceptual usage, check specific implementation)
spawner.spawn(playerAddress, { ... });
```

### Syncing
The `GameStateSync` listens for on-chain events to update the game UI.
```typescript
syncer.subscribe('AttackEvent', (event) => {
    console.log('Damage:', event.damage);
});
```

## 📄 License
MIT
