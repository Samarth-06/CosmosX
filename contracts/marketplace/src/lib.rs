#![no_std]

mod storage;
mod types;
mod errors;

use soroban_sdk::{contract, contractimpl, symbol_short, token, Address, Env, Symbol, Vec};

use crate::errors::Error;
use crate::types::{AssetMetadata, Listing, Offer};

#[contract]
pub struct MarketplaceContract;

#[contractimpl]
impl MarketplaceContract {
    pub fn initialize(env: Env, admin: Address, token: Address) -> Result<(), Error> {
        if storage::has_admin(&env) {
            return Err(Error::AlreadyInitialized);
        }
        storage::set_admin(&env, &admin);
        storage::set_token(&env, &token);
        env.events().publish((symbol_short!("init"),), (admin, token));
        Ok(())
    }

    pub fn register_asset(env: Env, asset_id: Symbol, metadata: AssetMetadata) -> Result<(), Error> {
        let admin = storage::get_admin(&env);
        admin.require_auth();
        if storage::get_metadata(&env, &asset_id).is_some() {
            return Err(Error::AlreadyRegistered);
        }
        storage::set_metadata(&env, &asset_id, &metadata);
        env.events().publish((symbol_short!("register"), asset_id), ());
        Ok(())
    }

    pub fn mint_to(env: Env, asset_id: Symbol, to: Address) -> Result<(), Error> {
        let admin = storage::get_admin(&env);
        admin.require_auth();
        let meta = match storage::get_metadata(&env, &asset_id) {
            Some(m) => m,
            None => return Err(Error::NotRegistered),
        };
        let minted = storage::get_minted_supply(&env, &asset_id);
        if minted >= meta.max_supply {
            return Err(Error::MaxSupplyReached);
        }
        if storage::get_owner(&env, &asset_id).is_some() {
            return Err(Error::AlreadyMinted);
        }
        storage::increment_minted_supply(&env, &asset_id);
        storage::set_owner(&env, &asset_id, &to);
        env.events().publish((symbol_short!("mint"), asset_id), to);
        Ok(())
    }

    pub fn transfer(env: Env, asset_id: Symbol, to: Address) -> Result<(), Error> {
        let from = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        from.require_auth();
        if storage::get_listing(&env, &asset_id).is_some() {
            return Err(Error::MustDelistFirst);
        }
        storage::set_owner(&env, &asset_id, &to);
        env.events().publish((symbol_short!("transfer"), asset_id), (from, to));
        Ok(())
    }

    pub fn list(env: Env, asset_id: Symbol, price: i128) -> Result<(), Error> {
        if price <= 0 {
            return Err(Error::InvalidPrice);
        }
        let owner = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        owner.require_auth();
        let listing = Listing {
            price,
            seller: owner.clone(),
            listed_at_ledger: env.ledger().sequence(),
        };
        storage::set_listing(&env, &asset_id, &listing);
        env.events().publish((symbol_short!("list"), asset_id), (owner, price));
        Ok(())
    }

    pub fn delist(env: Env, asset_id: Symbol) -> Result<(), Error> {
        let owner = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        owner.require_auth();
        if storage::get_listing(&env, &asset_id).is_none() {
            return Err(Error::NotListed);
        }
        storage::remove_listing(&env, &asset_id);
        env.events().publish((symbol_short!("delist"), asset_id), owner);
        Ok(())
    }

    pub fn buy(env: Env, asset_id: Symbol, buyer: Address) -> Result<(), Error> {
        buyer.require_auth();
        let listing = match storage::get_listing(&env, &asset_id) {
            Some(l) => l,
            None => return Err(Error::NotListed),
        };
        let seller = listing.seller.clone();
        let current_owner = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        if current_owner != seller {
            return Err(Error::StaleListing);
        }
        if buyer == seller {
            return Err(Error::CannotBuyOwnListing);
        }
        let token_client = token::Client::new(&env, &storage::get_token(&env));
        token_client.transfer(&buyer, &seller, &listing.price);
        storage::remove_listing(&env, &asset_id);
        storage::set_owner(&env, &asset_id, &buyer);
        // Remove any open offers from the buyer (they now own the asset).
        let mut offers = storage::get_offers(&env, &asset_id);
        let mut i = 0u32;
        while i < offers.len() {
            if let Some(o) = offers.get(i) {
                if o.bidder == buyer {
                    offers.remove(i);
                } else {
                    i += 1;
                }
            } else {
                break;
            }
        }
        storage::set_offers(&env, &asset_id, &offers);
        env.events().publish((symbol_short!("buy"), asset_id), (buyer, seller, listing.price));
        Ok(())
    }

    pub fn make_offer(env: Env, asset_id: Symbol, price: i128, bidder: Address) -> Result<u64, Error> {
        bidder.require_auth();
        if price <= 0 {
            return Err(Error::InvalidPrice);
        }
        if storage::get_metadata(&env, &asset_id).is_none() {
            return Err(Error::NotRegistered);
        }
        if let Some(owner) = storage::get_owner(&env, &asset_id) {
            if owner == bidder {
                return Err(Error::CannotOfferOwnAsset);
            }
        }
        let offer_id = storage::next_offer_id(&env);
        let offer = Offer {
            offer_id,
            asset_id: asset_id.clone(),
            price,
            bidder: bidder.clone(),
            created_at_ledger: env.ledger().sequence(),
        };
        let mut offers = storage::get_offers(&env, &asset_id);
        offers.push_back(offer);
        storage::set_offers(&env, &asset_id, &offers);
        env.events().publish((symbol_short!("offer"), asset_id), (offer_id, bidder, price));
        Ok(offer_id)
    }

    pub fn accept_offer(env: Env, asset_id: Symbol, offer_id: u64) -> Result<(), Error> {
        let owner = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        owner.require_auth();
        let mut offers = storage::get_offers(&env, &asset_id);
        let mut found_offer: Option<Offer> = None;
        let mut found_index: Option<u32> = None;
        for i in 0..offers.len() {
            if let Some(o) = offers.get(i) {
                if o.offer_id == offer_id {
                    found_offer = Some(o);
                    found_index = Some(i);
                    break;
                }
            }
        }
        let offer = match found_offer {
            Some(o) => o,
            None => return Err(Error::OfferNotFound),
        };
        let idx = found_index.unwrap();
        let token_client = token::Client::new(&env, &storage::get_token(&env));
        token_client.transfer(&offer.bidder, &owner, &offer.price);
        storage::set_owner(&env, &asset_id, &offer.bidder);
        storage::remove_listing(&env, &asset_id);
        offers.remove(idx);
        storage::set_offers(&env, &asset_id, &offers);
        env.events().publish(
            (symbol_short!("accept"), asset_id),
            (offer_id, offer.bidder, owner, offer.price),
        );
        Ok(())
    }

    pub fn reject_offer(env: Env, asset_id: Symbol, offer_id: u64) -> Result<(), Error> {
        let owner = match storage::get_owner(&env, &asset_id) {
            Some(o) => o,
            None => return Err(Error::AssetNotFound),
        };
        owner.require_auth();
        let mut offers = storage::get_offers(&env, &asset_id);
        let mut found_index: Option<u32> = None;
        for i in 0..offers.len() {
            if let Some(o) = offers.get(i) {
                if o.offer_id == offer_id {
                    found_index = Some(i);
                    break;
                }
            }
        }
        let idx = match found_index {
            Some(i) => i,
            None => return Err(Error::OfferNotFound),
        };
        offers.remove(idx);
        storage::set_offers(&env, &asset_id, &offers);
        env.events().publish((symbol_short!("reject"), asset_id), (offer_id, owner));
        Ok(())
    }

    pub fn owner_of(env: Env, asset_id: Symbol) -> Option<Address> {
        storage::get_owner(&env, &asset_id)
    }

    pub fn has_asset(env: Env, address: Address, asset_id: Symbol) -> bool {
        storage::get_owner(&env, &asset_id)
            .map(|owner| owner == address)
            .unwrap_or(false)
    }

    pub fn get_listing(env: Env, asset_id: Symbol) -> Option<Listing> {
        storage::get_listing(&env, &asset_id)
    }

    pub fn get_offers(env: Env, asset_id: Symbol) -> Vec<Offer> {
        storage::get_offers(&env, &asset_id)
    }

    pub fn get_metadata(env: Env, asset_id: Symbol) -> Option<AssetMetadata> {
        storage::get_metadata(&env, &asset_id)
    }

    pub fn get_minted_supply(env: Env, asset_id: Symbol) -> u32 {
        storage::get_minted_supply(&env, &asset_id)
    }

    pub fn get_admin(env: Env) -> Address {
        storage::get_admin(&env)
    }
}

mod test;
