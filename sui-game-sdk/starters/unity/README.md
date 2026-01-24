# Unity 2D RPG Starter + Sui Game SDK

A specialized Unity starter kit designed to work with the `sui-game-sdk` ecosystem.

## 🌟 Features
- **Authentic Project Structure**: Pre-configured with `Assets/Scripts` and `Assets/Scenes`.
- **Sui Integration**:
  - `SuiManager`: Handles RPC connections and mimics the JS SDK's `Session` management.
  - `HeroManager`: Demonstrates `Spawner` (Minting) and `Sync` (State updates) concepts.
- **Sample Game**: "Sui Quest" - Mint a hero and slay boars on-chain!
- **Independent**: Includes its own Move contract and deployment script.

## 🚀 Getting Started

### Prerequisites
- Unity 2021.3+ (LTS recommended)
- Node.js (for deploying the contract)
- Sui CLI installed and configured

### 1. Deploy the Move Contract
```bash
# From the Unity starter directory
node deploy.js
```
Copy the **Package ID** output from the deployment.

### 2. Configure Unity
1. Open this folder in Unity Hub.
2. Open `Assets/Scripts/Sui/HeroManager.cs`.
3. Replace `GamePackageId` with your deployed Package ID.
   ```csharp
   public string GamePackageId = "0x..."; // Your ID here
   ```

### 3. Play
1. Open `Assets/Scenes/Main.unity`.
2. Press **Play**.
3. Use the (Simulated) UI or Console logs to interact.
   - **Mint Hero**: Generates a transaction payload.
   - **Slay Boar**: Uses the hero to perform an action.

## 🧩 Architecture

This starter mirrors the `sui-game-sdk` (TypeScript) architecture:

| Concept | Unity Implementation | Description |
|---|---|---|
| **Session** | `SuiManager.ActiveAddress` | Manages the player's active wallet address |
| **Spawner** | `SuiManager.SpawnAsset` | Constructs Move Calls to create/modify objects |
| **Sync** | `SuiManager.SyncState` | Polls the chain for object updates and events |

## 📁 Project Structure

```
unity/
├── Assets/
│   ├── Scenes/
│   │   └── Main.unity
│   └── Scripts/
│       ├── Core/
│       │   ├── GameManager.cs
│       │   └── PlayerController.cs
│       └── Sui/
│           ├── SuiManager.cs
│           └── HeroManager.cs
├── move/                  # Move smart contract
│   └── sources/
│       └── hero.move
└── deploy.js             # Deployment script
```

> **Note**: This starter uses raw HTTP requests to keep dependencies light. For production, integrate a dedicated Unity Wallet Adapter.
