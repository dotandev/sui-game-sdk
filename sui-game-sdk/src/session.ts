import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { SuiClient } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';

export class SessionManager {
    private ephemeralKeyPair: Ed25519Keypair;
    private client: SuiClient;
    public sessionAddress: string;

    constructor(client: SuiClient, existingSecretKey?: string) {
        this.client = client;
        if (existingSecretKey) {
            this.ephemeralKeyPair = Ed25519Keypair.fromSecretKey(existingSecretKey);
        } else {
            this.ephemeralKeyPair = new Ed25519Keypair();
        }
        this.sessionAddress = this.ephemeralKeyPair.toSuiAddress();
    }

    /**
     * Gets the public key of the session (ephemeral) wallet.
     * The main wallet should authorize this key to sign transactions on its behalf
     * (e.g. via Sponsored Transactions or a Smart Account capability).
     */
    getPublicKey(): string {
        return this.ephemeralKeyPair.getPublicKey().toBase64();
    }

    /**
     * Export the session key to save local state (e.g. localStorage).
     */
    exportSession(): string {
        return this.ephemeralKeyPair.getSecretKey();
    }

    /**
     * Signs and Executes a transaction using the session key.
     * Note: This usually requires the transaction to be Sponsored or the Session Key to handle gas.
     */
    async executeSessionTx(tx: Transaction) {
        tx.setSender(this.sessionAddress);
        const { bytes, signature } = await tx.sign({ client: this.client, signer: this.ephemeralKeyPair });

        return this.client.executeTransactionBlock({
            transactionBlock: bytes,
            signature: signature,
            options: {
                showEffects: true,
                showEvents: true
            }
        });
    }
}
