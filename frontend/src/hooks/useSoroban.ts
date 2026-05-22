import { useCallback } from 'react';
import * as StellarSdk from 'stellar-sdk';
import { CONTRACT_ID, HORIZON_URL, SOROBAN_RPC_URL } from '../utils/stellar';

const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL);
const sorobanServer = new StellarSdk.rpc.Server(SOROBAN_RPC_URL);
const MERCHANT_SECRET = import.meta.env.VITE_MERCHANT_SECRET;

function merchantIdToScVal(publicKey: string) {
  return StellarSdk.nativeToScVal(StellarSdk.StrKey.decodeEd25519PublicKey(publicKey), { type: 'bytes' });
}

function symbolToScVal(value: string) {
  return StellarSdk.nativeToScVal(value, { type: 'symbol' });
}

function u32ToScVal(value: number) {
  return StellarSdk.nativeToScVal(value, { type: 'u32' });
}

function u64ToScVal(value: number | bigint) {
  return StellarSdk.nativeToScVal(BigInt(value), { type: 'u64' });
}

function i128ToScVal(value: number | bigint) {
  return StellarSdk.nativeToScVal(BigInt(value), { type: 'i128' });
}

function parseSimulationResult(simulation: any) {
  const xdrValue = simulation?.result?.xdr ?? simulation?.xdr;
  if (!xdrValue) return null;

  try {
    const scVal = StellarSdk.xdr.ScVal.fromXDR(xdrValue, 'base64');
    return StellarSdk.scValToNative(scVal);
  } catch {
    return null;
  }
}

export type SorobanInvokeResult =
  | { status: 'submitted'; response: unknown }
  | { status: 'simulated'; simulation: unknown };

export function useSoroban() {
  const buildTx = useCallback(
    async (method: string, args: StellarSdk.xdr.ScVal[], sourcePublicKey: string) => {
      if (!sourcePublicKey) {
        throw new Error('Wallet not connected');
      }

      const accountResponse = await horizonServer.accounts().accountId(sourcePublicKey).call();
      const account = new StellarSdk.Account(sourcePublicKey, accountResponse.sequence);
      return new StellarSdk.TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: StellarSdk.Networks.TESTNET,
      })
        .addOperation(
          StellarSdk.Operation.invokeContractFunction({
            contract: CONTRACT_ID,
            function: method,
            args,
          })
        )
        .setTimeout(30)
        .build();
    },
    []
  );

  const invokeContract = useCallback(
    async (
      method: string,
      args: StellarSdk.xdr.ScVal[],
      sourcePublicKey: string,
      submit = false
    ): Promise<SorobanInvokeResult> => {
      const tx = await buildTx(method, args, sourcePublicKey);

      if (submit && MERCHANT_SECRET) {
        const signer = StellarSdk.Keypair.fromSecret(MERCHANT_SECRET);
        const preparedTx = await sorobanServer.prepareTransaction(tx);
        preparedTx.sign(signer);
        const response = await sorobanServer.sendTransaction(preparedTx);
        return { status: 'submitted', response };
      }

      const simulation = await sorobanServer.simulateTransaction(tx);
      return { status: 'simulated', simulation };
    },
    [buildTx]
  );

  const initializeMerchant = useCallback(
    async (merchantPublicKey: string, submit = false) => {
      return invokeContract(
        'initialize_merchant',
        [merchantIdToScVal(merchantPublicKey)],
        merchantPublicKey,
        submit
      );
    },
    [invokeContract]
  );

  const getTransactionCount = useCallback(
    async (merchantPublicKey: string) => {
      const tx = await buildTx('get_transaction_count', [], merchantPublicKey);
      const simulation = await sorobanServer.simulateTransaction(tx);
      return parseSimulationResult(simulation) as number | null;
    },
    [buildTx]
  );

  const getTransaction = useCallback(
    async (merchantPublicKey: string, txId: number) => {
      const tx = await buildTx('get_transaction', [u64ToScVal(txId)], merchantPublicKey);
      const simulation = await sorobanServer.simulateTransaction(tx);
      return parseSimulationResult(simulation);
    },
    [buildTx]
  );

  const getCategory = useCallback(
    async (merchantPublicKey: string, txId: number) => {
      const tx = await buildTx('get_category', [u64ToScVal(txId)], merchantPublicKey);
      const simulation = await sorobanServer.simulateTransaction(tx);
      return parseSimulationResult(simulation) as number | null;
    },
    [buildTx]
  );

  const getCustomCategory = useCallback(
    async (merchantPublicKey: string, categoryId: number) => {
      const tx = await buildTx(
        'get_custom_category',
        [u32ToScVal(categoryId)],
        merchantPublicKey
      );
      const simulation = await sorobanServer.simulateTransaction(tx);
      return parseSimulationResult(simulation);
    },
    [buildTx]
  );

  const getEvents = useCallback(async () => {
    return sorobanServer.getEvents({
      filters: [{ type: 'contract', contractIds: [CONTRACT_ID] }],
    });
  }, []);

  const createCategory = useCallback(
    async (
      merchantPublicKey: string,
      categoryId: number,
      name: string,
      submit = false
    ) => {
      return invokeContract(
        'create_category',
        [
          merchantIdToScVal(merchantPublicKey),
          u32ToScVal(categoryId),
          symbolToScVal(name),
        ],
        merchantPublicKey,
        submit
      );
    },
    [invokeContract]
  );

  const buildPaymentTransaction = useCallback(
    async (
      sourcePublicKey: string,
      destination: string,
      amountXlm: number,
      memo?: string
    ) => {
      if (!sourcePublicKey) {
        throw new Error('Wallet not connected');
      }

      const accountResponse = await horizonServer.accounts().accountId(sourcePublicKey).call();
      const account = new StellarSdk.Account(sourcePublicKey, accountResponse.sequence);
      const builder = new StellarSdk.TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: StellarSdk.Networks.TESTNET,
      })
        .addOperation(
          StellarSdk.Operation.payment({
            destination,
            asset: StellarSdk.Asset.native(),
            amount: amountXlm.toFixed(7),
          })
        )
        .setTimeout(30);

      if (memo) {
        builder.addMemo(StellarSdk.Memo.text(memo.slice(0, 28)));
      }

      return builder.build();
    },
    []
  );

  const sendPayment = useCallback(
    async (
      merchantPublicKey: string,
      recipientAddress: string,
      amountXlm: number,
      memo?: string,
      submit = false
    ): Promise<SorobanInvokeResult> => {
      const tx = await buildPaymentTransaction(
        merchantPublicKey,
        recipientAddress,
        amountXlm,
        memo
      );

      if (submit) {
        if (!MERCHANT_SECRET) {
          throw new Error('Merchant secret is not configured for payment submission.');
        }

        const signer = StellarSdk.Keypair.fromSecret(MERCHANT_SECRET);
        tx.sign(signer);
        const response = await horizonServer.submitTransaction(tx);
        return { status: 'submitted', response };
      }

      const simulation = await sorobanServer.simulateTransaction(tx);
      return { status: 'simulated', simulation };
    },
    [buildPaymentTransaction]
  );

  const recordTransaction = useCallback(
    async (
      merchantPublicKey: string,
      amountXlm: number,
      channel: string,
      timestampSeconds: number,
      submit = false
    ) => {
      return invokeContract(
        'record_transaction',
        [
          merchantIdToScVal(merchantPublicKey),
          i128ToScVal(BigInt(Math.round(amountXlm * 1_000_000))),
          symbolToScVal(channel),
          u64ToScVal(timestampSeconds),
        ],
        merchantPublicKey,
        submit
      );
    },
    [invokeContract]
  );

  const tagTransaction = useCallback(
    async (
      merchantPublicKey: string,
      txId: number,
      categoryId: number,
      submit = false
    ) => {
      return invokeContract(
        'tag_transaction',
        [
          merchantIdToScVal(merchantPublicKey),
          u64ToScVal(txId),
          u32ToScVal(categoryId),
        ],
        merchantPublicKey,
        submit
      );
    },
    [invokeContract]
  );

  const retagTransaction = useCallback(
    async (
      merchantPublicKey: string,
      txId: number,
      newCategoryId: number,
      reason: string,
      submit = false
    ) => {
      return invokeContract(
        'retag_transaction',
        [
          merchantIdToScVal(merchantPublicKey),
          u64ToScVal(txId),
          u32ToScVal(newCategoryId),
          symbolToScVal(reason),
        ],
        merchantPublicKey,
        submit
      );
    },
    [invokeContract]
  );

  return {
    initializeMerchant,
    getTransactionCount,
    getTransaction,
    getCategory,
    getCustomCategory,
    getEvents,
    createCategory,
    recordTransaction,
    sendPayment,
    tagTransaction,
    retagTransaction,
  };
}
