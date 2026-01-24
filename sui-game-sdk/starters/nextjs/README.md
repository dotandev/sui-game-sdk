# Next.js Game Starter + Sui Game SDK

A modern Next.js 14 web game that **directly uses** the `sui-game-sdk` package.

## ✨ Features
- **Direct SDK Integration**: Uses actual `SessionManager`, `AssetSpawner`, and `GameStateSync` from sui-game-sdk
- **Modern Stack**: Next.js 14 App Router + TypeScript + Tailwind CSS
- **Real-time Events**: Live event streaming from the blockchain
- **Beautiful UI**: Glassmorphic design with gradients and animations

## 🚀 Quick Start

### 1. Deploy the Move Contract
```bash
npm install
npm run deploy
```
Copy the **Package ID** and **Admin Cap** from the output.

### 2. Configure Environment
Copy the example env file:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your deployed contract details:
```env
NEXT_PUBLIC_PACKAGE_ID=0x...  # Your deployed package ID
NEXT_PUBLIC_ADMIN_CAP=0x...   # Your admin cap ID
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 How It Uses sui-game-sdk

This starter demonstrates **direct usage** of the SDK:

### Session Management
```typescript
import { SessionManager } from 'sui-game-sdk';

const sessionManager = new SessionManager(suiClient);
console.log(sessionManager.sessionAddress); // Auto-generated session wallet
```

### Asset Spawning
```typescript
import { AssetSpawner } from 'sui-game-sdk';

const spawner = new AssetSpawner(suiClient, {
    packageId: PACKAGE_ID,
    module: 'hero',
    function: 'mint_hero',
    adminCapId: ADMIN_CAP
});
```

### Game State Sync
```typescript
import { GameStateSync } from 'sui-game-sdk';

const sync = new GameStateSync(suiClient);

sync.subscribe('AttackEvent', (event) => {
    console.log('Damage:', event.parsedJson.damage_dealt);
});

sync.startPolling(PACKAGE_ID);
```

## 🎮 Game Flow

1. **Session Created**: Automatic on page load
2. **Hero Check**: Queries blockchain for existing hero
3. **Mint Hero**: Creates a new hero NFT (requires admin cap)
4. **Slay Boar**: Executes on-chain action, earns XP
5. **Level Up**: Automatic when XP threshold reached

## 🏗️ Project Structure

```
nextjs/
├── app/
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Main page
│   └── globals.css      # Global styles
├── components/
│   └── HeroGame.tsx     # Main game component
├── lib/
│   └── sui-client.ts    # SDK initialization
└── package.json
```

## 🔧 Build for Production

```bash
npm run build
npm start
```

## 📝 Notes

- This is a **client-side** app. Session keys are generated in the browser.
- For production, integrate a proper wallet adapter (e.g., Sui Wallet, Ethos).
- The SDK handles all blockchain interactions seamlessly.
