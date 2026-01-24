'use client';

import { useEffect, useState } from 'react';
import { Transaction } from '@mysten/sui/transactions';
import { sessionManager, gameStateSync, PACKAGE_ID, MODULE, suiClient } from '@/lib/sui-client';

export default function HeroGame() {
    const [sessionAddress, setSessionAddress] = useState<string>('');
    const [heroId, setHeroId] = useState<string | null>(null);
    const [events, setEvents] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Initialize session
        const address = sessionManager.sessionAddress;
        setSessionAddress(address);

        // Subscribe to game events using GameStateSync
        gameStateSync.subscribe(`${PACKAGE_ID}::${MODULE}::AttackEvent`, (event) => {
            const data = event.parsedJson as any;
            setEvents(prev => [...prev, `⚔️ Hero dealt ${data.damage_dealt} damage!`]);
        });

        gameStateSync.subscribe(`${PACKAGE_ID}::${MODULE}::LevelUpEvent`, (event) => {
            const data = event.parsedJson as any;
            setEvents(prev => [...prev, `🎉 LEVEL UP! New Level: ${data.new_level}`]);
        });

        // Start polling for events
        gameStateSync.startPolling(PACKAGE_ID);

        // Check for existing hero
        checkForHero(address);

        return () => {
            // Cleanup if needed
        };
    }, []);

    const checkForHero = async (address: string) => {
        try {
            const heroes = await suiClient.getOwnedObjects({
                owner: address,
                options: { showType: true, showContent: true }
            });

            const heroObj = heroes.data.find(d => d.data?.type === `${PACKAGE_ID}::${MODULE}::Hero`);
            if (heroObj) {
                setHeroId(heroObj.data?.objectId || null);
                setEvents(prev => [...prev, `✅ Hero found: ${heroObj.data?.objectId}`]);
            } else {
                setEvents(prev => [...prev, '❌ No hero found. Mint one to start!']);
            }
        } catch (error) {
            console.error('Error checking for hero:', error);
        }
    };

    const mintHero = async () => {
        setLoading(true);
        try {
            // Note: In a real app, you'd need admin cap or open minting
            setEvents(prev => [...prev, '🔨 Minting hero... (requires admin cap)']);
            // This is a placeholder - actual minting requires proper setup
        } catch (error) {
            setEvents(prev => [...prev, `❌ Error: ${error}`]);
        } finally {
            setLoading(false);
        }
    };

    const slayBoar = async () => {
        if (!heroId) {
            setEvents(prev => [...prev, '❌ No hero to fight with!']);
            return;
        }

        setLoading(true);
        try {
            const tx = new Transaction();
            tx.moveCall({
                target: `${PACKAGE_ID}::${MODULE}::slay_boar`,
                arguments: [tx.object(heroId)]
            });

            const result = await sessionManager.executeSessionTx(tx);
            setEvents(prev => [...prev, `✅ Boar slain! Tx: ${result.digest}`]);
        } catch (error) {
            setEvents(prev => [...prev, `❌ Error: ${error}`]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-5xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                    ⚔️ Sui Quest
                </h1>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
                    <h2 className="text-2xl font-semibold mb-4">Session Info</h2>
                    <p className="text-sm text-gray-300 mb-2">Session Address:</p>
                    <code className="block bg-black/30 p-3 rounded text-xs break-all">
                        {sessionAddress}
                    </code>
                    <p className="text-xs text-yellow-400 mt-2">
                        💡 Fund this address with Testnet SUI to play!
                    </p>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6 border border-white/20">
                    <h2 className="text-2xl font-semibold mb-4">Hero Status</h2>
                    {heroId ? (
                        <div>
                            <p className="text-green-400 mb-2">✅ Hero Ready!</p>
                            <code className="block bg-black/30 p-3 rounded text-xs break-all">
                                {heroId}
                            </code>
                        </div>
                    ) : (
                        <p className="text-gray-400">No hero found</p>
                    )}
                </div>

                <div className="flex gap-4 mb-6">
                    <button
                        onClick={mintHero}
                        disabled={loading}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105"
                    >
                        🔨 Mint Hero
                    </button>
                    <button
                        onClick={slayBoar}
                        disabled={loading || !heroId}
                        className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105"
                    >
                        ⚔️ Slay Boar
                    </button>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                    <h2 className="text-2xl font-semibold mb-4">Event Log</h2>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {events.length === 0 ? (
                            <p className="text-gray-400 text-sm">No events yet...</p>
                        ) : (
                            events.map((event, i) => (
                                <div key={i} className="bg-black/30 p-3 rounded text-sm">
                                    {event}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
