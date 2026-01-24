module sui_quest::hero {
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;
    use sui::event;

    // --- Structs ---

    struct Hero has key, store {
        id: UID,
        name: vector<u8>,
        level: u64,
        experience: u64,
        hp: u64,
        strength: u64,
    }

    struct GameAdmin has key {
        id: UID,
    }

    // --- Events ---

    struct HeroMinted has copy, drop {
        id: address,
        name: vector<u8>,
        owner: address,
    }

    struct AttackEvent has copy, drop {
        hero_id: address,
        damage_dealt: u64,
        enemy_hp_remaining: u64, // simplified
    }

    struct LevelUpEvent has copy, drop {
        hero_id: address,
        new_level: u64,
    }

    // --- Initializer ---

    fun init(ctx: &mut TxContext) {
        let admin = GameAdmin { id: object::new(ctx) };
        transfer::transfer(admin, tx_context::sender(ctx));
    }

    // --- Entry Functions ---

    public entry fun mint_hero(
        _admin: &GameAdmin, // Require admin to mint (simulate controlled spawning)
        name: vector<u8>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        let id = object::new(ctx);
        let hero_id = object::uid_to_address(&id);
        
        let hero = Hero {
            id,
            name,
            level: 1,
            experience: 0,
            hp: 100,
            strength: 10,
        };

        event::emit(HeroMinted {
            id: hero_id,
            name,
            owner: recipient
        });

        transfer::public_transfer(hero, recipient);
    }

    public entry fun slay_boar(hero: &mut Hero, ctx: &mut TxContext) {
        // Simulate combat logic
        // In reality, you'd use on-chain randomness or a specific Monster object
        
        // 1. Calculate Damage (Strength +/- random noise simulated)
        let damage = hero.strength + 2; 

        // 2. Grant XP
        hero.experience = hero.experience + 10;
        
        // 3. Check Level Up
        if (hero.experience >= 100) {
            hero.level = hero.level + 1;
            hero.experience = 0;
            hero.strength = hero.strength + 5;
            event::emit(LevelUpEvent {
                hero_id: object::uid_to_address(&hero.id),
                new_level: hero.level
            });
        };

        event::emit(AttackEvent {
            hero_id: object::uid_to_address(&hero.id),
            damage_dealt: damage,
            enemy_hp_remaining: 0 
        });
    }

    // --- Accessors (View Functions) ---
    public fun get_level(hero: &Hero): u64 {
        hero.level
    }
}
