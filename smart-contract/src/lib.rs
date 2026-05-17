#![no_std]

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, Address, Env, Map, Symbol, Vec};

#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Admin,
    Metadata,
    Balances,
    Frozen(Address),
}

#[derive(Clone)]
#[contracttype]
pub struct AssetMetadata {
    pub name: Symbol,
    pub symbol: Symbol,
    pub decimals: u32,
    pub simulation_only: bool,
}

#[derive(Clone)]
#[contracttype]
pub struct PositionView {
    pub holder: Address,
    pub balance: i128,
    pub frozen: bool,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum LedgerError {
    AlreadyInitialized = 1,
    NotAuthorized = 2,
    InvalidAmount = 3,
    FrozenAccount = 4,
    InsufficientBalance = 5,
    MissingMetadata = 6,
}

#[contract]
pub struct MetalLedger;

#[contractimpl]
impl MetalLedger {
    pub fn init(env: Env, admin: Address, name: Symbol, symbol: Symbol, decimals: u32) -> Result<(), LedgerError> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(LedgerError::AlreadyInitialized);
        }

        admin.require_auth();

        let metadata = AssetMetadata {
            name,
            symbol,
            decimals,
            simulation_only: true,
        };

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Metadata, &metadata);
        env.storage()
            .persistent()
            .set(&DataKey::Balances, &Map::<Address, i128>::new(&env));

        Ok(())
    }

    pub fn metadata(env: Env) -> Result<AssetMetadata, LedgerError> {
        env.storage()
            .instance()
            .get(&DataKey::Metadata)
            .ok_or(LedgerError::MissingMetadata)
    }

    pub fn mint(env: Env, to: Address, amount: i128) -> Result<i128, LedgerError> {
        require_positive(amount)?;
        require_admin(&env)?;
        require_not_frozen(&env, &to)?;

        let next_balance = read_balance(&env, &to) + amount;
        write_balance(&env, &to, next_balance);

        Ok(next_balance)
    }

    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) -> Result<(), LedgerError> {
        require_positive(amount)?;
        from.require_auth();
        require_not_frozen(&env, &from)?;
        require_not_frozen(&env, &to)?;

        let from_balance = read_balance(&env, &from);
        if from_balance < amount {
            return Err(LedgerError::InsufficientBalance);
        }

        write_balance(&env, &from, from_balance - amount);
        write_balance(&env, &to, read_balance(&env, &to) + amount);

        Ok(())
    }

    pub fn freeze(env: Env, holder: Address, frozen: bool) -> Result<(), LedgerError> {
        require_admin(&env)?;
        env.storage().persistent().set(&DataKey::Frozen(holder), &frozen);
        Ok(())
    }

    pub fn balance(env: Env, holder: Address) -> i128 {
        read_balance(&env, &holder)
    }

    pub fn position(env: Env, holder: Address) -> PositionView {
        PositionView {
            balance: read_balance(&env, &holder),
            frozen: is_frozen(&env, &holder),
            holder,
        }
    }

    pub fn holders(env: Env, accounts: Vec<Address>) -> Vec<PositionView> {
        let mut views = Vec::new(&env);
        for account in accounts.iter() {
            views.push_back(PositionView {
                balance: read_balance(&env, &account),
                frozen: is_frozen(&env, &account),
                holder: account,
            });
        }
        views
    }
}

fn require_admin(env: &Env) -> Result<(), LedgerError> {
    let admin: Address = env
        .storage()
        .instance()
        .get(&DataKey::Admin)
        .ok_or(LedgerError::NotAuthorized)?;
    admin.require_auth();
    Ok(())
}

fn require_positive(amount: i128) -> Result<(), LedgerError> {
    if amount <= 0 {
        return Err(LedgerError::InvalidAmount);
    }
    Ok(())
}

fn require_not_frozen(env: &Env, holder: &Address) -> Result<(), LedgerError> {
    if is_frozen(env, holder) {
        return Err(LedgerError::FrozenAccount);
    }
    Ok(())
}

fn is_frozen(env: &Env, holder: &Address) -> bool {
    env.storage()
        .persistent()
        .get(&DataKey::Frozen(holder.clone()))
        .unwrap_or(false)
}

fn read_balance(env: &Env, holder: &Address) -> i128 {
    let balances: Map<Address, i128> = env
        .storage()
        .persistent()
        .get(&DataKey::Balances)
        .unwrap_or(Map::new(env));

    balances.get(holder.clone()).unwrap_or(0)
}

fn write_balance(env: &Env, holder: &Address, next_balance: i128) {
    let mut balances: Map<Address, i128> = env
        .storage()
        .persistent()
        .get(&DataKey::Balances)
        .unwrap_or(Map::new(env));

    balances.set(holder.clone(), next_balance);
    env.storage().persistent().set(&DataKey::Balances, &balances);
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;
    use soroban_sdk::{symbol_short, Env};

    #[test]
    fn mint_transfer_and_freeze_flow() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(MetalLedger, ());
        let client = MetalLedgerClient::new(&env, &contract_id);

        let admin = Address::generate(&env);
        let alice = Address::generate(&env);
        let bob = Address::generate(&env);

        client.init(&admin, &symbol_short!("gold"), &symbol_short!("xau"), &6);
        client.mint(&alice, &500);
        assert_eq!(client.balance(&alice), 500);

        client.transfer(&alice, &bob, &125);
        assert_eq!(client.balance(&alice), 375);
        assert_eq!(client.balance(&bob), 125);

        client.freeze(&bob, &true);
        assert!(client.position(&bob).frozen);
        assert!(client.try_transfer(&bob, &alice, &25).is_err());
        assert_eq!(client.balance(&bob), 125);
        assert_eq!(client.balance(&alice), 375);
    }
}
