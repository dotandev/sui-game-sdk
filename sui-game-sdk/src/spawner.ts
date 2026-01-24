import { Transaction } from '@mysten/sui/transactions';
import { SuiClient } from '@mysten/sui/client';

export type SpawnConfig = {
    packageId: string;
    module: string;
    function: string;
    adminCapId: string; // AdminCap required to mint usually
};

export class AssetSpawner {
    private client: SuiClient;
    private config: SpawnConfig;

    constructor(client: SuiClient, config: SpawnConfig) {
        this.client = client;
        this.config = config;
    }

    /**
     * Creates a transaction to spawn a new Game Asset (NFT).
     * @param recipient The player address receiving the asset
     * @param attributes Optional map of attributes to set immediately (if contract supports it)
     */
    spawn(recipient: string, attributes?: Record<string, any>) {
        const tx = new Transaction();

        // This assumes a standard mint function signature:
        // mint(admin_cap, recipient, attributes_keys, attributes_values)
        // or similar. This is a generic implementation.

        const args = [
            tx.object(this.config.adminCapId),
            tx.pure.address(recipient)
        ];

        if (attributes) {
            const keys = Object.keys(attributes);
            const values = Object.values(attributes).map(String);

            args.push(tx.pure.vector('string', keys));
            args.push(tx.pure.vector('string', values));
        }

        tx.moveCall({
            target: `${this.config.packageId}::${this.config.module}::${this.config.function}`,
            arguments: args
        });

        return tx;
    }
}
