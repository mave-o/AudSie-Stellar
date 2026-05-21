import { Horizon, Keypair, Networks, TransactionBuilder, Operation, Asset } from '@stellar/stellar-sdk';

const HORIZON_URL = import.meta.env.VITE_HORIZON_URL || 'https://horizon-testnet.stellar.org';
const FRIENDBOT_URL = 'https://friendbot.stellar.org';

export class StellarUtils {
  private horizon: Horizon.Server;

  constructor() {
    this.horizon = new Horizon.Server(HORIZON_URL);
  }

  /**
   * Create a new random keypair
   */
  createKeypair(): Keypair {
    return Keypair.random();
  }

  /**
   * Get account balance from Horizon
   */
  async getBalance(publicKey: string): Promise<string> {
    try {
      const account = await this.horizon.loadAccount(publicKey);
      const nativeBalance = account.balances.find((b) => b.asset_type === 'native');
      return nativeBalance?.balance || '0';
    } catch (error) {
      console.error('Error fetching balance:', error);
      return '0';
    }
  }

  /**
   * Fund an account via Friendbot (testnet only)
   */
  async fundAccountViaFriendbot(publicKey: string): Promise<boolean> {
    try {
      const response = await fetch(`${FRIENDBOT_URL}?addr=${publicKey}`);
      return response.ok;
    } catch (error) {
      console.error('Error funding account:', error);
      return false;
    }
  }

  /**
   * Get transaction history for an account
   */
  async getTransactionHistory(publicKey: string, limit: number = 20): Promise<any[]> {
    try {
      const response = await this.horizon.transactions()
        .forAccount(publicKey)
        .limit(limit)
        .order('desc')
        .call();
      return response.records || [];
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return [];
    }
  }

  /**
   * Build and sign a payment transaction
   */
  async buildPaymentTx(
    sourcePublicKey: string,
    sourceSecret: string,
    destinationPublicKey: string,
    amount: string
  ): Promise<string> {
    try {
      const sourcePair = Keypair.fromSecret(sourceSecret);
      const sourceAccount = await this.horizon.loadAccount(sourcePublicKey);

      const tx = new TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: Networks.TESTNET,
      })
        .addOperation(
          Operation.payment({
            destination: destinationPublicKey,
            asset: Asset.native(),
            amount: amount,
          })
        )
        .setTimeout(30)
        .build();

      tx.sign(sourcePair);
      const result = await this.horizon.submitTransaction(tx);
      return result.hash;
    } catch (error) {
      console.error('Error building payment transaction:', error);
      throw error;
    }
  }

  /**
   * Convert XLM to stroops (1 XLM = 10,000,000 stroops)
   */
  xlmToStroops(xlm: number): number {
    return Math.round(xlm * 10_000_000);
  }

  /**
   * Convert stroops to XLM
   */
  stroopsToXlm(stroops: number): number {
    return stroops / 10_000_000;
  }

  /**
   * Convert XLM to PHP (mock rate: 1 XLM = 50 PHP for testnet)
   */
  xlmToPhp(xlm: number): number {
    const RATE_XLM_TO_PHP = 50;
    return xlm * RATE_XLM_TO_PHP;
  }

  /**
   * Get Stellar Expert explorer URL for transaction
   */
  getExplorerUrl(txHash: string): string {
    const network = import.meta.env.VITE_NETWORK || 'testnet';
    return `https://stellar.expert/explorer/${network}/tx/${txHash}`;
  }

  /**
   * Get Stellar Expert explorer URL for account
   */
  getAccountExplorerUrl(publicKey: string): string {
    const network = import.meta.env.VITE_NETWORK || 'testnet';
    return `https://stellar.expert/explorer/${network}/account/${publicKey}`;
  }
}

// Export singleton instance
export const stellarUtils = new StellarUtils();
