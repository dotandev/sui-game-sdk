import { SuiClient, SuiEvent } from '@mysten/sui/client';

export type GameEventHandler = (event: SuiEvent) => void;

export class GameStateSync {
    private client: SuiClient;
    private pollingInterval: NodeJS.Timeout | null = null;
    private handlers: Map<string, GameEventHandler[]> = new Map();
    private lastTxDigest: string | undefined;

    constructor(client: SuiClient) {
        this.client = client;
    }

    /**
     * Subscribe to a specific Move Event type (e.g. "0x...::game::AttackEvent")
     */
    subscribe(eventType: string, handler: GameEventHandler) {
        if (!this.handlers.has(eventType)) {
            this.handlers.set(eventType, []);
        }
        this.handlers.get(eventType)?.push(handler);
    }

    /**
     * Starts polling for events.
     * @param packageId The package to filter events by
     * @param intervalMs Polling interval in milliseconds
     */
    async startPolling(packageId: string, intervalMs: number = 2000) {
        if (this.pollingInterval) return;

        this.pollingInterval = setInterval(async () => {
            try {
                // Fetch events
                const events = await this.client.queryEvents({
                    query: { MoveModule: { package: packageId, module: 'game' } }, // simplified query
                    limit: 10,
                    cursor: this.lastTxDigest ? { txDigest: this.lastTxDigest, eventSeq: '0' } : undefined
                });

                for (const event of events.data) {
                    const handlers = this.handlers.get(event.type);
                    if (handlers) {
                        handlers.forEach(h => h(event));
                    }
                    this.lastTxDigest = event.id.txDigest;
                }
            } catch (e) {
                console.error('Error polling game state:', e);
            }
        }, intervalMs);
    }

    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }
}
