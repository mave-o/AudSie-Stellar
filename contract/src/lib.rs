#![no_std]
use soroban_sdk::{contract, contractimpl, Env, Symbol, symbol_short, Vec, IntoVal, FromVal};

/// Transaction record structure
#[derive(Clone)]
#[repr(C)]
pub struct TxRecord {
    pub merchant_id: Symbol,
    pub amount: i128,        // in stroops (1 XLM = 10,000,000 stroops)
    pub channel: Symbol,     // "gcash", "maya", "cash", "bank", "stellar"
    pub timestamp: u64,
}

/// Category assignment for a transaction
#[derive(Clone)]
#[repr(C)]
pub struct CategoryAssignment {
    pub tx_id: u64,
    pub category_id: u32,
    pub timestamp: u64,
}

#[contract]
pub struct AuditContract;

#[contractimpl]
impl AuditContract {
    /// Record a transaction on-chain
    /// Returns the unique transaction ID
    pub fn record_tx(
        env: Env,
        merchant_id: Symbol,
        amount: i128,
        channel: Symbol,
        timestamp: u64,
    ) -> u64 {
        // Get current counter or initialize to 0
        let counter_key = (symbol_short!("cnt"), merchant_id);
        let mut tx_id: u64 = env
            .storage()
            .persistent()
            .get(&counter_key)
            .unwrap_or(Ok(0))
            .unwrap_or(0);

        tx_id += 1;

        // Create and store transaction record
        let tx_key = (symbol_short!("tx"), merchant_id, tx_id);
        let record = TxRecord {
            merchant_id,
            amount,
            channel,
            timestamp,
        };

        env.storage().persistent().set(&tx_key, &record);

        // Update counter
        env.storage().persistent().set(&counter_key, &tx_id);

        // Emit event for indexers
        env.events().publish(
            (symbol_short!("txrec"),),
            (merchant_id, tx_id, amount, channel, timestamp),
        );

        tx_id
    }

    /// Retrieve a recorded transaction
    pub fn get_tx(env: Env, merchant_id: Symbol, tx_id: u64) -> Result<TxRecord, Symbol> {
        let tx_key = (symbol_short!("tx"), merchant_id, tx_id);
        env.storage()
            .persistent()
            .get(&tx_key)
            .ok_or(symbol_short!("notfnd"))?
            .map_err(|_| symbol_short!("err"))
    }

    /// Assign a category to a transaction
    pub fn tag_transaction(
        env: Env,
        merchant_id: Symbol,
        tx_id: u64,
        category_id: u32,
    ) -> Result<(), Symbol> {
        // Check if transaction exists
        let tx_key = (symbol_short!("tx"), merchant_id, tx_id);
        let _tx = env
            .storage()
            .persistent()
            .get::<_, TxRecord>(&tx_key)
            .ok_or(symbol_short!("notfnd"))?
            .map_err(|_| symbol_short!("err"))?;

        // Check if already tagged
        let cat_key = (symbol_short!("cat"), merchant_id, tx_id);
        if env.storage().persistent().has(&cat_key) {
            return Err(symbol_short!("tagged"));
        }

        // Store category assignment
        env.storage()
            .persistent()
            .set(&cat_key, &category_id);

        // Emit event
        env.events().publish(
            (symbol_short!("tagd"),),
            (merchant_id, tx_id, category_id),
        );

        Ok(())
    }

    /// Re-categorize a transaction with reason
    pub fn retag_transaction(
        env: Env,
        merchant_id: Symbol,
        tx_id: u64,
        new_category_id: u32,
        reason: Symbol,
    ) -> Result<(), Symbol> {
        // Check if transaction exists
        let tx_key = (symbol_short!("tx"), merchant_id, tx_id);
        let _tx = env
            .storage()
            .persistent()
            .get::<_, TxRecord>(&tx_key)
            .ok_or(symbol_short!("notfnd"))?
            .map_err(|_| symbol_short!("err"))?;

        // Get old category
        let cat_key = (symbol_short!("cat"), merchant_id, tx_id);
        let old_category_id: u32 = env
            .storage()
            .persistent()
            .get(&cat_key)
            .ok_or(symbol_short!("nocat"))?
            .map_err(|_| symbol_short!("err"))?;

        // Update category
        env.storage()
            .persistent()
            .set(&cat_key, &new_category_id);

        // Log retagging in history
        let now = env.ledger().timestamp();
        let log_key = (symbol_short!("log"), merchant_id, tx_id);
        env.storage().persistent().set(
            &log_key,
            &(old_category_id, new_category_id, reason, now),
        );

        // Emit event with full audit trail
        env.events().publish(
            (symbol_short!("retag"),),
            (merchant_id, tx_id, old_category_id, new_category_id, reason),
        );

        Ok(())
    }

    /// Get category for a transaction
    pub fn get_category(env: Env, merchant_id: Symbol, tx_id: u64) -> Result<u32, Symbol> {
        let cat_key = (symbol_short!("cat"), merchant_id, tx_id);
        env.storage()
            .persistent()
            .get(&cat_key)
            .ok_or(symbol_short!("nocat"))?
            .map_err(|_| symbol_short!("err"))
    }

    /// Get total transaction count for merchant
    pub fn get_tx_count(env: Env, merchant_id: Symbol) -> u64 {
        let counter_key = (symbol_short!("cnt"), merchant_id);
        env.storage()
            .persistent()
            .get(&counter_key)
            .unwrap_or(Ok(0))
            .unwrap_or(0)
    }

    /// Get all transactions for a merchant (limited by max_txs to prevent large responses)
    pub fn get_merchant_txs(
        env: Env,
        merchant_id: Symbol,
        max_txs: u32,
    ) -> Vec<(u64, i128, Symbol, u64)> {
        let mut txs = Vec::new(&env);
        let count = Self::get_tx_count(env.clone(), merchant_id);
        
        // Iterate from latest backward
        let start = if count > max_txs as u64 {
            count - max_txs as u64
        } else {
            0
        };

        for i in (start + 1)..=count {
            let tx_key = (symbol_short!("tx"), merchant_id, i);
            if let Ok(Ok(record)) = env.storage().persistent().get::<_, TxRecord>(&tx_key) {
                txs.push_back((i, record.amount, record.channel, record.timestamp));
            }
        }

        txs
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::Env;

    #[test]
    fn test_record_and_retrieve() {
        let env = Env::default();
        let contract = AuditContractClient::new(&env, &env.register_contract(None, AuditContract));

        let merchant = symbol_short!("m001");
        let tx_id = contract.record_tx(
            &merchant,
            1_000_000,  // 0.1 XLM
            &symbol_short!("gcash"),
            1700000000,
        );

        assert_eq!(tx_id, 1);

        let retrieved = contract.get_tx(&merchant, &tx_id).unwrap();
        assert_eq!(retrieved.amount, 1_000_000);
    }

    #[test]
    fn test_multiple_transactions() {
        let env = Env::default();
        let contract = AuditContractClient::new(&env, &env.register_contract(None, AuditContract));

        let merchant = symbol_short!("m001");

        // Record 3 transactions
        let tx1 = contract.record_tx(&merchant, 1_000_000, &symbol_short!("gcash"), 1700000000);
        let tx2 = contract.record_tx(&merchant, 2_000_000, &symbol_short!("cash"), 1700000100);
        let tx3 = contract.record_tx(&merchant, 3_000_000, &symbol_short!("maya"), 1700000200);

        assert_eq!(tx1, 1);
        assert_eq!(tx2, 2);
        assert_eq!(tx3, 3);

        // Verify all retrievable
        assert_eq!(contract.get_tx(&merchant, &tx1).unwrap().amount, 1_000_000);
        assert_eq!(contract.get_tx(&merchant, &tx2).unwrap().amount, 2_000_000);
        assert_eq!(contract.get_tx(&merchant, &tx3).unwrap().amount, 3_000_000);
    }

    #[test]
    fn test_categorization() {
        let env = Env::default();
        let contract = AuditContractClient::new(&env, &env.register_contract(None, AuditContract));

        let merchant = symbol_short!("m001");
        let tx_id = contract.record_tx(&merchant, 1_000_000, &symbol_short!("gcash"), 1700000000);

        // Tag transaction
        let result = contract.tag_transaction(&merchant, &tx_id, &101);
        assert!(result.is_ok());

        // Verify category
        let category = contract.get_category(&merchant, &tx_id).unwrap();
        assert_eq!(category, 101);

        // Cannot tag twice
        let double_tag = contract.tag_transaction(&merchant, &tx_id, &102);
        assert!(double_tag.is_err());
    }

    #[test]
    fn test_retag_transaction() {
        let env = Env::default();
        let contract = AuditContractClient::new(&env, &env.register_contract(None, AuditContract));

        let merchant = symbol_short!("m001");
        let tx_id = contract.record_tx(&merchant, 1_000_000, &symbol_short!("gcash"), 1700000000);

        // Initial tag
        contract.tag_transaction(&merchant, &tx_id, &101).unwrap();
        assert_eq!(contract.get_category(&merchant, &tx_id).unwrap(), 101);

        // Retag with reason
        let result = contract.retag_transaction(&merchant, &tx_id, &102, &symbol_short!("refund"));
        assert!(result.is_ok());

        // Verify new category
        assert_eq!(contract.get_category(&merchant, &tx_id).unwrap(), 102);
    }

    #[test]
    fn test_tx_count() {
        let env = Env::default();
        let contract = AuditContractClient::new(&env, &env.register_contract(None, AuditContract));

        let merchant = symbol_short!("m001");

        assert_eq!(contract.get_tx_count(&merchant), 0);

        contract.record_tx(&merchant, 1_000_000, &symbol_short!("gcash"), 1700000000);
        contract.record_tx(&merchant, 2_000_000, &symbol_short!("cash"), 1700000100);

        assert_eq!(contract.get_tx_count(&merchant), 2);
    }
}
