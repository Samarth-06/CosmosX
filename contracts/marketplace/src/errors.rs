use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone)]
#[cfg_attr(test, derive(Debug, Eq, PartialEq, PartialOrd, Ord))]
#[repr(u32)]
pub enum Error {
    NotListed = 1,
    AssetNotFound = 2,
    StaleListing = 3,
    CannotBuyOwnListing = 4,
    AlreadyRegistered = 5,
    NotRegistered = 6,
    MaxSupplyReached = 7,
    AlreadyMinted = 8,
    InvalidPrice = 9,
    MustDelistFirst = 10,
    CannotOfferOwnAsset = 11,
    OfferNotFound = 12,
    AlreadyInitialized = 13,
}
