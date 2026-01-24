# How Each Starter Uses sui-game-sdk

This document shows exactly how each starter template uses the `sui-game-sdk` concepts.

## 📊 Quick Comparison

| Starter | SDK Usage | Language | Integration Type |
|---------|-----------|----------|------------------|
| **TypeScript** | Direct | TypeScript | Native SDK |
| **Next.js** | Direct | TypeScript/React | Native SDK |
| **Unity** | Simulated | C# | HTTP/RPC |
| **Godot** | Simulated | GDScript | HTTP/RPC |

---

## 1. TypeScript Starter (Native SDK)

**Location**: `starter/client/index.ts`

### Session Management
```typescript
import { SessionManager } from 'sui-game-sdk';

const session = new SessionManager(client);
console.log(session.sessionAddress); // Auto-generated wallet
```

### Asset Spawning
```typescript
import { AssetSpawner } from 'sui-game-sdk';

const spawner = new AssetSpawner(client, {
    packageId: PACKAGE_ID,
    module: 'hero',
    function: 'mint_hero',
    adminCapId: ADMIN_CAP
});

// Spawn a hero
const tx = spawner.spawn(playerAddress, { name: 'Warrior' });
```

### Game State Sync
```typescript
import { GameStateSync } from 'sui-game-sdk';

const syncer = new GameStateSync(client);

syncer.subscribe(`${PACKAGE_ID}::hero::AttackEvent`, (event) => {
    console.log('Damage:', event.parsedJson.damage_dealt);
});

syncer.startPolling(PACKAGE_ID);
```

---

## 2. Next.js Starter (Native SDK)

**Location**: `starters/nextjs/lib/sui-client.ts` + `components/HeroGame.tsx`

### Session Management
```typescript
// lib/sui-client.ts
import { SessionManager } from 'sui-game-sdk';

export const sessionManager = new SessionManager(suiClient);

// components/HeroGame.tsx
const [sessionAddress, setSessionAddress] = useState('');

useEffect(() => {
    setSessionAddress(sessionManager.sessionAddress);
}, []);
```

### Asset Spawning
```typescript
// lib/sui-client.ts
import { AssetSpawner } from 'sui-game-sdk';

export const assetSpawner = new AssetSpawner(suiClient, {
    packageId: PACKAGE_ID,
    module: MODULE,
    function: 'mint_hero',
    adminCapId: process.env.NEXT_PUBLIC_ADMIN_CAP
});
```

### Game State Sync
```typescript
// components/HeroGame.tsx
import { gameStateSync } from '@/lib/sui-client';

useEffect(() => {
    gameStateSync.subscribe(`${PACKAGE_ID}::${MODULE}::AttackEvent`, (event) => {
        const data = event.parsedJson as any;
        setEvents(prev => [...prev, `⚔️ Dealt ${data.damage_dealt} damage!`]);
    });

    gameStateSync.startPolling(PACKAGE_ID);
}, []);
```

---

## 3. Unity Starter (Simulated SDK)

**Location**: `starters/unity/Assets/Scripts/Sui/`

Unity cannot use the JS SDK directly, so it **simulates** the concepts using C# and HTTP requests.

### Session Management
```csharp
// SuiManager.cs
public class SuiManager : MonoBehaviour
{
    public string ActiveAddress { get; private set; }
    
    public void Initialize(string address)
    {
        ActiveAddress = address; // Simulates SessionManager.sessionAddress
    }
}
```

### Asset Spawning
```csharp
// SuiManager.cs - Maps to AssetSpawner.spawn()
public void SpawnAsset(string packageId, string module, string function, 
                       string[] args, Action<string> onConstructed)
{
    // Constructs Move Call payload
    var payload = new {
        target = $"{packageId}::{module}::{function}",
        arguments = args,
        sender = ActiveAddress
    };
    
    onConstructed(JsonUtility.ToJson(payload));
}

// HeroManager.cs - Usage
SuiManager.Instance.SpawnAsset(
    GamePackageId, 
    "hero", 
    "mint_hero", 
    new string[] { "UnityHero" },
    (payload) => Debug.Log("Sign this: " + payload)
);
```

### Game State Sync
```csharp
// SuiManager.cs - Maps to GameStateSync
public void SyncState(string address, Action<string> onResult)
{
    string params = $"[\"{address}\", {{ \"options\": {{ \"showType\": true }} }}]";
    StartCoroutine(RpcCall("suix_getOwnedObjects", params, onResult, null));
}
```

---

## 4. Godot Starter (Simulated SDK)

**Location**: `starters/godot/scripts/sui/`

Godot also simulates the SDK using GDScript and HTTP requests.

### Session Management
```gdscript
# sui_service.gd
class_name SuiService

# Simulates session address (would be set externally)
const PLAYER_ADDRESS = "0x..."
```

### Asset Spawning
```gdscript
# sui_service.gd - Maps to AssetSpawner.spawn()
func spawn_asset(package: String, module: String, function: String, 
                 args: Array, sender: String):
    var payload = {
        "target": "%s::%s::%s" % [package, module, function],
        "arguments": args,
        "sender": sender,
        "type": "move_call"
    }
    print("[SuiService] Spawn Payload: ", JSON.stringify(payload))
    return payload

# hero_controller.gd - Usage
func mint_hero():
    sui_service.spawn_asset(
        GAME_PACKAGE_ID, 
        HERO_MODULE, 
        "mint_hero", 
        ["GodotWarrior"], 
        PLAYER_ADDRESS
    )
```

### Game State Sync
```gdscript
# sui_service.gd - Maps to GameStateSync
func sync_state(address: String):
    var method = "suix_getOwnedObjects"
    var params = [address, { "options": { "showType": true } }]
    send_rpc(method, params)

# hero_controller.gd - Usage with signal
func _ready():
    sui_service.rpc_response.connect(_on_sui_response)
    sui_service.sync_state(PLAYER_ADDRESS)
```

---

## 🎯 Key Takeaways

### Direct SDK Usage (TypeScript, Next.js)
- ✅ Import classes directly from `sui-game-sdk`
- ✅ Full type safety and IntelliSense
- ✅ Automatic transaction building
- ✅ Built-in event polling

### Simulated SDK (Unity, Godot)
- ⚙️ Replicates SDK concepts using native language
- ⚙️ Uses raw HTTP/JSON-RPC for blockchain communication
- ⚙️ Requires manual transaction payload construction
- ⚙️ Demonstrates the **patterns** that the SDK automates

### Why Simulate?
Unity (C#) and Godot (GDScript) cannot directly import the TypeScript SDK. The simulated versions teach developers:
1. How the SDK works under the hood
2. The blockchain interaction patterns
3. How to integrate Sui into any platform

For production Unity/Godot games, consider:
- Using a backend service that uses the real SDK
- Integrating platform-specific Sui SDKs if available
- Building a bridge layer between the game and a Node.js service
