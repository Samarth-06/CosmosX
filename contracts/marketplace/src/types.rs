use soroban_sdk::{contracttype, Address, String};

// AssetType — collectible category. Variants reserved for future phases must
// remain in the enum so the ABI/storage layout stays stable.
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug, PartialEq))]
pub enum AssetType {
    Exoplanet,
    RocketSkin,
    Cosmetic,
}

// Rarity tier — mirrors the NFTRarity union in the frontend.
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug, PartialEq))]
pub enum Rarity {
    Common,
    Uncommon,
    Rare,
    Epic,
    Legendary,
}

// Immutable per-asset description stored in persistent storage at registration.
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug))]
pub struct AssetMetadata {
    pub name: String,
    pub asset_type: AssetType,
    pub rarity: Rarity,
    pub uri: String,
    pub max_supply: u32,
}

// Created by list(); destroyed by delist(), buy(), or accept_offer().
// Price in stroops (1 XLM = 10_000_000 stroops).
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug))]
pub struct Listing {
    pub price: i128,
    pub seller: Address,
    pub listed_at_ledger: u32,
}

// A buy offer submitted by a bidder. Stored as Vec<Offer> per asset.
// XLM is NOT escrowed on-chain; payment is routed at accept_offer time.
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug))]
pub struct Offer {
    pub offer_id: u64,
    pub asset_id: soroban_sdk::Symbol,
    pub price: i128,
    pub bidder: Address,
    pub created_at_ledger: u32,
}

// Storage keys. Instance = global singletons; Persistent = per-asset data.
#[contracttype]
#[derive(Clone)]
#[cfg_attr(test, derive(Debug))]
pub enum DataKey {
    Admin,
    TokenContract,
    NextOfferId,
    Owner(soroban_sdk::Symbol),
    Listing(soroban_sdk::Symbol),
    Offers(soroban_sdk::Symbol),
    Metadata(soroban_sdk::Symbol),
    MintedSupply(soroban_sdk::Symbol),
}
