#![allow(clippy::all)]
use soroban_sdk::{Address, Env, Symbol, Vec};

use crate::types::{AssetMetadata, DataKey, Listing, Offer};

// Persistent storage TTL constants (ledger count).
// Stellar closes one ledger every ~5 s. 30 days ≈ 518_400 ledgers.
const TTL_TARGET: u32 = 518_400;
const TTL_THRESHOLD: u32 = 100_000;

// ── Instance storage (global singletons) ─────────────────────────────────────

pub fn get_admin(env: &Env) -> Address {
    env.storage().instance().get(&DataKey::Admin).unwrap()
}

pub fn set_admin(env: &Env, admin: &Address) {
    env.storage().instance().set(&DataKey::Admin, admin);
}

pub fn has_admin(env: &Env) -> bool {
    env.storage().instance().has(&DataKey::Admin)
}

pub fn get_token(env: &Env) -> Address {
    env.storage().instance().get(&DataKey::TokenContract).unwrap()
}

pub fn set_token(env: &Env, token: &Address) {
    env.storage().instance().set(&DataKey::TokenContract, token);
}

pub fn next_offer_id(env: &Env) -> u64 {
    let id: u64 = env.storage().instance().get(&DataKey::NextOfferId).unwrap_or(0u64);
    env.storage().instance().set(&DataKey::NextOfferId, &(id + 1));
    id
}

// ── Persistent storage (per-asset) ───────────────────────────────────────────

// Shared TTL bump — called after every persistent write so entries survive
// the default 30-day TTL window without explicit renewal.
#[inline(always)]
fn bump(env: &Env, key: &DataKey) {
    env.storage().persistent().extend_ttl(key, TTL_THRESHOLD, TTL_TARGET);
}

pub fn get_owner(env: &Env, asset_id: &Symbol) -> Option<Address> {
    env.storage().persistent().get(&DataKey::Owner(asset_id.clone()))
}

pub fn set_owner(env: &Env, asset_id: &Symbol, owner: &Address) {
    let key = DataKey::Owner(asset_id.clone());
    env.storage().persistent().set(&key, owner);
    bump(env, &key);
}

pub fn get_metadata(env: &Env, asset_id: &Symbol) -> Option<AssetMetadata> {
    env.storage().persistent().get(&DataKey::Metadata(asset_id.clone()))
}

pub fn set_metadata(env: &Env, asset_id: &Symbol, meta: &AssetMetadata) {
    let key = DataKey::Metadata(asset_id.clone());
    env.storage().persistent().set(&key, meta);
    bump(env, &key);
}

pub fn get_minted_supply(env: &Env, asset_id: &Symbol) -> u32 {
    env.storage()
        .persistent()
        .get(&DataKey::MintedSupply(asset_id.clone()))
        .unwrap_or(0u32)
}

pub fn increment_minted_supply(env: &Env, asset_id: &Symbol) -> u32 {
    let key = DataKey::MintedSupply(asset_id.clone());
    let count: u32 = env.storage().persistent().get(&key).unwrap_or(0u32) + 1;
    env.storage().persistent().set(&key, &count);
    bump(env, &key);
    count
}

pub fn get_listing(env: &Env, asset_id: &Symbol) -> Option<Listing> {
    env.storage().persistent().get(&DataKey::Listing(asset_id.clone()))
}

pub fn set_listing(env: &Env, asset_id: &Symbol, listing: &Listing) {
    let key = DataKey::Listing(asset_id.clone());
    env.storage().persistent().set(&key, listing);
    bump(env, &key);
}

pub fn remove_listing(env: &Env, asset_id: &Symbol) {
    env.storage().persistent().remove(&DataKey::Listing(asset_id.clone()));
}

pub fn get_offers(env: &Env, asset_id: &Symbol) -> Vec<Offer> {
    env.storage()
        .persistent()
        .get(&DataKey::Offers(asset_id.clone()))
        .unwrap_or(Vec::new(env))
}

pub fn set_offers(env: &Env, asset_id: &Symbol, offers: &Vec<Offer>) {
    let key = DataKey::Offers(asset_id.clone());
    env.storage().persistent().set(&key, offers);
    bump(env, &key);
}
