// Audsie Soroban Audit Ledger Smart Contract
// Purpose: Record transactions and their categorization immutably on the blockchain

use soroban_sdk::{contract, contractimpl, contracttype, Env, Symbol, Bytes, xdr::{ScErrorCode, ScErrorType}};

// ============================================================================
// ERROR TYPES
// ============================================================================

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
#[repr(u32)]
pub enum ContractError {
    MerchantExists = 1,
    MerchantNotFound = 2,
    TransactionNotFound = 3,
    AlreadyTagged = 4,
    NotTagged = 5,
    CategoryExists = 6,
}

impl ContractError {
    pub fn into_error(self) -> soroban_sdk::Error {
        soroban_sdk::Error::from((ScErrorType::Contract, ScErrorCode::InvalidAction))
    }
}

// ============================================================================
// DATA TYPES
// ============================================================================

#[contracttype]
pub struct MerchantProfile {
    pub merchant_id: Bytes,
    pub total_transactions: u64,
}

#[contracttype]
pub struct Transaction {
    pub tx_id: u64,
    pub merchant_id: Bytes,
    pub amount_stroops: i128,
    pub channel: Symbol,
    pub timestamp_s: u64,
}

#[contracttype]
pub struct CategoryAssignment {
    pub tx_id: u64,
    pub category_id: u32,
}

#[contracttype]
pub struct CustomCategory {
    pub category_id: u32,
    pub name: Symbol,
}

// ============================================================================
// SMART CONTRACT
// ============================================================================

#[contract]
pub struct AuditLedger;

#[contractimpl]
impl AuditLedger {
    /// Initialize merchant profile
    pub fn initialize_merchant(env: Env, merchant_id: Bytes) -> Result<(), soroban_sdk::Error> {
        let key = Bytes::from_slice(&env, b"profile");
        if env.storage().persistent().has(&key) {
            return Err(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::InvalidAction,
            )));
        }

        let profile = MerchantProfile {
            merchant_id: merchant_id.clone(),
            total_transactions: 0,
        };

        env.storage().persistent().set(&key, &profile);

        env.events().publish(
            ("merchant", merchant_id),
            ("merchant-initialized",),
        );

        Ok(())
    }

    /// Record a transaction on-chain
    pub fn record_transaction(
        env: Env,
        merchant_id: Bytes,
        amount_stroops: i128,
        channel: Symbol,
        timestamp_s: u64,
    ) -> Result<u64, soroban_sdk::Error> {
        let profile_key = Bytes::from_slice(&env, b"profile");
        let mut profile: MerchantProfile = env
            .storage()
            .persistent()
            .get(&profile_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;

        let tx_id = profile.total_transactions;
        profile.total_transactions += 1;

        env.storage().persistent().set(&profile_key, &profile);

        let tx = Transaction {
            tx_id,
            merchant_id: merchant_id.clone(),
            amount_stroops,
            channel: channel.clone(),
            timestamp_s,
        };

        let tx_key = (Bytes::from_slice(&env, b"tx"), tx_id);
        env.storage().persistent().set(&tx_key, &tx);

        env.events().publish(
            ("merchant", merchant_id),
            ("transaction-recorded", tx_id, amount_stroops, channel, timestamp_s),
        );

        Ok(tx_id)
    }

    /// Assign a category to a transaction (immutable first tagging)
    pub fn tag_transaction(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
        category_id: u32,
    ) -> Result<(), soroban_sdk::Error> {
        let tx_key = (Bytes::from_slice(&env, b"tx"), tx_id);
        let _tx: Transaction = env
            .storage()
            .persistent()
            .get(&tx_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;

        let cat_key = (Bytes::from_slice(&env, b"category"), tx_id);
        if env.storage().persistent().has(&cat_key) {
            return Err(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::InvalidAction,
            )));
        }

        let assignment = CategoryAssignment { tx_id, category_id };
        env.storage().persistent().set(&cat_key, &assignment);

        env.events().publish(
            ("merchant", merchant_id),
            ("transaction-tagged", tx_id, category_id),
        );

        Ok(())
    }

    /// Retag a transaction with audit trail
    pub fn retag_transaction(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
        new_category_id: u32,
        reason: Symbol,
    ) -> Result<(), soroban_sdk::Error> {
        let tx_key = (Bytes::from_slice(&env, b"tx"), tx_id);
        let _tx: Transaction = env
            .storage()
            .persistent()
            .get(&tx_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;

        let cat_key = (Bytes::from_slice(&env, b"category"), tx_id);
        let old_assignment: CategoryAssignment = env
            .storage()
            .persistent()
            .get(&cat_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;

        let old_category_id = old_assignment.category_id;

        let new_assignment = CategoryAssignment {
            tx_id,
            category_id: new_category_id,
        };
        env.storage().persistent().set(&cat_key, &new_assignment);

        env.events().publish(
            ("merchant", merchant_id),
            (
                "transaction-retagged",
                tx_id,
                old_category_id,
                new_category_id,
                reason,
            ),
        );

        Ok(())
    }

    /// Create a custom category
    pub fn create_category(
        env: Env,
        merchant_id: Bytes,
        category_id: u32,
        name: Symbol,
    ) -> Result<(), soroban_sdk::Error> {
        let category_key = (Bytes::from_slice(&env, b"custom_cat"), category_id);
        if env.storage().persistent().has(&category_key) {
            return Err(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::InvalidAction,
            )));
        }

        let category = CustomCategory { category_id, name: name.clone() };
        env.storage().persistent().set(&category_key, &category);

        env.events().publish(
            ("merchant", merchant_id),
            ("category-created", category_id, name),
        );

        Ok(())
    }

    /// Get a stored custom category by ID
    pub fn get_custom_category(env: Env, category_id: u32) -> Result<CustomCategory, soroban_sdk::Error> {
        let category_key = (Bytes::from_slice(&env, b"custom_cat"), category_id);
        env.storage()
            .persistent()
            .get(&category_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))
    }

    /// Get transaction
    pub fn get_transaction(env: Env, tx_id: u64) -> Result<Transaction, soroban_sdk::Error> {
        let tx_key = (Bytes::from_slice(&env, b"tx"), tx_id);
        env.storage()
            .persistent()
            .get(&tx_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))
    }

    /// Get category for a transaction
    pub fn get_category(env: Env, tx_id: u64) -> Result<u32, soroban_sdk::Error> {
        let cat_key = (Bytes::from_slice(&env, b"category"), tx_id);
        let assignment: CategoryAssignment = env
            .storage()
            .persistent()
            .get(&cat_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;
        Ok(assignment.category_id)
    }

    /// Get merchant transaction count
    pub fn get_transaction_count(env: Env) -> Result<u64, soroban_sdk::Error> {
        let profile_key = Bytes::from_slice(&env, b"profile");
        let profile: MerchantProfile = env
            .storage()
            .persistent()
            .get(&profile_key)
            .ok_or(soroban_sdk::Error::from((
                ScErrorType::Contract,
                ScErrorCode::MissingValue,
            )))?;
        Ok(profile.total_transactions)
    }
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_initialize_merchant() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let result = AuditLedger::initialize_merchant(env.clone(), merchant_id);

        assert!(result.is_ok());
    }

    #[test]
    fn test_record_transaction() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let channel = Symbol::new(&env, "stellar");

        let _ = AuditLedger::initialize_merchant(env.clone(), merchant_id.clone());

        let result = AuditLedger::record_transaction(
            env.clone(),
            merchant_id,
            100_000_000,
            channel,
            1716259200,
        );

        assert!(result.is_ok());
        assert_eq!(result.unwrap(), 0);
    }

    #[test]
    fn test_tag_transaction() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let channel = Symbol::new(&env, "stellar");

        let _ = AuditLedger::initialize_merchant(env.clone(), merchant_id.clone());
        let tx_id = AuditLedger::record_transaction(
            env.clone(),
            merchant_id.clone(),
            100_000_000,
            channel,
            1716259200,
        )
        .unwrap();

        let result = AuditLedger::tag_transaction(env.clone(), merchant_id, tx_id, 101);
        assert!(result.is_ok());

        let category = AuditLedger::get_category(env, tx_id).unwrap();
        assert_eq!(category, 101);
    }

    #[test]
    fn test_prevent_double_tagging() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let channel = Symbol::new(&env, "stellar");

        let _ = AuditLedger::initialize_merchant(env.clone(), merchant_id.clone());
        let tx_id = AuditLedger::record_transaction(
            env.clone(),
            merchant_id.clone(),
            100_000_000,
            channel,
            1716259200,
        )
        .unwrap();

        let _ = AuditLedger::tag_transaction(env.clone(), merchant_id.clone(), tx_id, 101);

        let result = AuditLedger::tag_transaction(env, merchant_id, tx_id, 102);
        assert!(result.is_err());
    }

    #[test]
    fn test_get_custom_category() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let channel = Symbol::new(&env, "stellar");
        let category_name = Symbol::new(&env, "Office");

        let _ = AuditLedger::initialize_merchant(env.clone(), merchant_id.clone());
        let _ = AuditLedger::create_category(env.clone(), merchant_id.clone(), 101, category_name.clone());

        let result = AuditLedger::get_custom_category(env.clone(), 101);
        assert!(result.is_ok());

        let category = result.unwrap();
        assert_eq!(category.category_id, 101);
        assert_eq!(category.name, category_name);
    }

    #[test]
    fn test_retag_with_audit_trail() {
        let env = Env::default();
        env.mock_all_auths();

        let merchant_id = Bytes::from_slice(&env, b"merchant123");
        let channel = Symbol::new(&env, "stellar");

        let _ = AuditLedger::initialize_merchant(env.clone(), merchant_id.clone());
        let tx_id = AuditLedger::record_transaction(
            env.clone(),
            merchant_id.clone(),
            100_000_000,
            channel,
            1716259200,
        )
        .unwrap();

        let _ = AuditLedger::tag_transaction(env.clone(), merchant_id.clone(), tx_id, 101);

        let reason = Symbol::new(&env, "customer_refund");
        let result = AuditLedger::retag_transaction(
            env.clone(),
            merchant_id,
            tx_id,
            102,
            reason,
        );
        assert!(result.is_ok());

        let category = AuditLedger::get_category(env, tx_id).unwrap();
        assert_eq!(category, 102);
    }
}
