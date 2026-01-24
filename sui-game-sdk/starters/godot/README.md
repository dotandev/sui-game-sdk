# Godot 4 RPG Starter + Sui Game SDK

A Godot 4 starter kit designed to seamlessly integrate with the `sui-game-sdk`.

## 🎮 Features
- **Godot 4 Architecture**: Uses `Scenes` and `Scripts` in a standard project layout.
- **Sui Integration**:
  - `SuiService`: Validates connection and handles RPC calls. Mimics `Session` and `Sync` logic.
  - `HeroController`: Demonstrates `Spawner` logic for minting and state updates.
- **Sui Quest**: A sample implementation of the cross-platform hero game.
- **Independent**: Includes its own Move contract and deployment script.

## 🔥 Quick Start

### Prerequisites
- Godot 4.2+
- Node.js (for deploying the contract)
- Sui CLI installed and configured

### 1. Deploy the Move Contract
```bash
# From the Godot starter directory
node deploy.js
```
Copy the **Package ID** output from the deployment.

### 2. Configuration
1. Open `scripts/sui/hero_controller.gd`.
2. Update the `GAME_PACKAGE_ID` constant with your deployed contract ID.
   ```gdscript
   const GAME_PACKAGE_ID = "0x..."
   ```

### 3. Open in Godot
1. Open Godot 4.
2. Click **Import** and navigate to this folder.
3. Select `project.godot`.

### 4. Play
1. Press **F5** (Play Main Scene).
2. Watch the Output / Debug Console.
3. Hook up the `mint_hero` and `slay_boar` functions to UI Buttons (not included in starter to keep it unopinionated).

## 🛠 SDK Mapping

| Concept | Godot Script | Description |
|---|---|---|
| **Session** | `SuiService` | Manages connection parameters |
| **Spawner** | `sui_service.spawn_asset` | Creates Move Call payloads to spawn assets |
| **Sync** | `sui_service.sync_state` | Synchronizes on-chain state to game objects |

## 📁 Project Structure

```
godot/
├── project.godot
├── scenes/
│   └── main.tscn
├── scripts/
│   ├── game_manager.gd
│   ├── player.gd
│   └── sui/
│       ├── sui_service.gd
│       └── hero_controller.gd
├── move/                  # Move smart contract
│   └── sources/
│       └── hero.move
└── deploy.js             # Deployment script
```

> **Pro Tip**: Use this starter as a module. Copy the `scripts/sui` folder into your existing Godot game!
