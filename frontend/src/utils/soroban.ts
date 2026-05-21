import * as SorobanRpc from '@soroban-rpc/js';
import { Contract, Keypair, TransactionBuilder, Networks, xdr } from '@stellar/stellar-sdk';

const SOROBAN_RPC_URL = import.meta.env.VITE_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org';
const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID || '';

export class SorobanUtils {
  private rpc: SorobanRpc.Server;

  constructor() {
    this.rpc = new SorobanRpc.Server(SOROBAN_RPC_URL);
  }

  /**
   * Record a transaction on the smart contract
   */
  async recordTransaction(
    merchantId: string,
    amount: number,
    channel: string,
    timestamp: number,
    merchantSecretKey: string
  ): Promise<{ txHash: string; ledger: number }> {
    try {
      const contract = new Contract(CONTRACT_ID);
      const keypair = Keypair.fromSecret(merchantSecretKey);
      const account = await this.rpc.getAccount(keypair.publicKey());

      const tx = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            'record_tx',
            xdr.ScVal.scvSymbol(merchantId),
            xdr.ScVal.scvI128(xdr.Int128Parts.fromBigInt(BigInt(amount))),
            xdr.ScVal.scvSymbol(channel),
            xdr.ScVal.scvU64(xdr.Uint64.fromString(timestamp.toString()))
          )
        )
        .setTimeout(30)
        .build();

      const prepared = await this.rpc.prepareTransaction(tx);
      prepared.sign(keypair);
      const result = await this.rpc.sendTransaction(prepared);

      return {
        txHash: result.hash,
        ledger: result.ledger,
      };
    } catch (error) {
      console.error('Error anchoring transaction:', error);
      throw error;
    }
  }

  /**
   * Tag a transaction with a category
   */
  async tagTransaction(
    merchantId: string,
    txId: number,
    categoryId: number,
    merchantSecretKey: string
  ): Promise<{ txHash: string; ledger: number }> {
    try {
      const contract = new Contract(CONTRACT_ID);
      const keypair = Keypair.fromSecret(merchantSecretKey);
      const account = await this.rpc.getAccount(keypair.publicKey());

      const tx = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            'tag_transaction',
            xdr.ScVal.scvSymbol(merchantId),
            xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString())),
            xdr.ScVal.scvU32(categoryId)
          )
        )
        .setTimeout(30)
        .build();

      const prepared = await this.rpc.prepareTransaction(tx);
      prepared.sign(keypair);
      const result = await this.rpc.sendTransaction(prepared);

      return {
        txHash: result.hash,
        ledger: result.ledger,
      };
    } catch (error) {
      console.error('Error tagging transaction:', error);
      throw error;
    }
  }

  /**
   * Retag a transaction with reason
   */
  async retagTransaction(
    merchantId: string,
    txId: number,
    newCategoryId: number,
    reason: string,
    merchantSecretKey: string
  ): Promise<{ txHash: string; ledger: number }> {
    try {
      const contract = new Contract(CONTRACT_ID);
      const keypair = Keypair.fromSecret(merchantSecretKey);
      const account = await this.rpc.getAccount(keypair.publicKey());

      const tx = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            'retag_transaction',
            xdr.ScVal.scvSymbol(merchantId),
            xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString())),
            xdr.ScVal.scvU32(newCategoryId),
            xdr.ScVal.scvSymbol(reason)
          )
        )
        .setTimeout(30)
        .build();

      const prepared = await this.rpc.prepareTransaction(tx);
      prepared.sign(keypair);
      const result = await this.rpc.sendTransaction(prepared);

      return {
        txHash: result.hash,
        ledger: result.ledger,
      };
    } catch (error) {
      console.error('Error retagging transaction:', error);
      throw error;
    }
  }

  /**
   * Get transaction from smart contract
   */
  async getTransaction(merchantId: string, txId: number, merchantSecretKey: string): Promise<any> {
    try {
      const contract = new Contract(CONTRACT_ID);
      const keypair = Keypair.fromSecret(merchantSecretKey);
      const account = await this.rpc.getAccount(keypair.publicKey());

      const tx = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            'get_tx',
            xdr.ScVal.scvSymbol(merchantId),
            xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString()))
          )
        )
        .setTimeout(30)
        .build();

      const prepared = await this.rpc.prepareTransaction(tx);
      prepared.sign(keypair);
      return await this.rpc.sendTransaction(prepared);
    } catch (error) {
      console.error('Error retrieving transaction:', error);
      throw error;
    }
  }

  /**
   * Get category for a transaction
   */
  async getCategory(
    merchantId: string,
    txId: number,
    merchantSecretKey: string
  ): Promise<number> {
    try {
      const contract = new Contract(CONTRACT_ID);
      const keypair = Keypair.fromSecret(merchantSecretKey);
      const account = await this.rpc.getAccount(keypair.publicKey());

      const tx = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          contract.call(
            'get_category',
            xdr.ScVal.scvSymbol(merchantId),
            xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString()))
          )
        )
        .setTimeout(30)
        .build();

      const prepared = await this.rpc.prepareTransaction(tx);
      prepared.sign(keypair);
      const result = await this.rpc.sendTransaction(prepared);
      
      // Parse result from xdr
      return 0; // TODO: Parse result
    } catch (error) {
      console.error('Error retrieving category:', error);
      throw error;
    }
  }
}

export const sorobanUtils = new SorobanUtils();
