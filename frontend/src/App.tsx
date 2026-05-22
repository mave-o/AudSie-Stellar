import { useCallback, useEffect, useMemo, useState } from 'react';
import { WalletContextProvider, useWallet } from './context/WalletContext';
import { AuthEntry } from './components/Auth/AuthEntry';
import { useAuth } from './context/AuthContext';
import { DashboardPanel } from './components/Dashboard/Home';
import { LedgerWorkspace } from './components/Ledger/LedgerWorkspace';
import { ExportPanel } from './components/Export/ExportPanel';
import { SendMoneyPanel } from './components/Transfer/SendMoney';
import { TransferHistory } from './components/Transfer/TransferHistory';
import { MobileNav } from './components/common/MobileNav';
import { useSoroban } from './hooks/useSoroban';
import { apiRequest } from './utils/api';
import type { TransferRecord } from './components/Transfer/types';
import { LedgerCategory, LedgerEvent, LedgerTransaction } from './components/Ledger/types';

const tabs = ['Dashboard', 'Ledger', 'Send Money', 'Export'] as const;

type Tab = (typeof tabs)[number];

const initialCategories: LedgerCategory[] = [
  { id: 1, name: 'Revenue', color: 'bg-emerald-500' },
  { id: 2, name: 'Supplies', color: 'bg-violet-500' },
  { id: 3, name: 'Rent', color: 'bg-orange-500' },
];

const initialTransactions: LedgerTransaction[] = [
  {
    id: 'TX-001',
    merchant: 'Acme Supplies',
    amount: 120.75,
    channel: 'POS',
    timestamp: '2026-05-20',
    categoryId: null,
  },
  {
    id: 'TX-002',
    merchant: 'Cafe Pacific',
    amount: 340.0,
    channel: 'Mobile',
    timestamp: '2026-05-20',
    categoryId: null,
  },
  {
    id: 'TX-003',
    merchant: 'OfficeRent PH',
    amount: 1250.0,
    channel: 'Bank',
    timestamp: '2026-05-19',
    categoryId: 3,
  },
];

function normalizeEventValue(value: unknown): unknown {
  if (value instanceof Uint8Array) {
    return new TextDecoder().decode(value);
  }
  if (typeof value === 'bigint') {
    return Number(value);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeEventValue);
  }
  return value;
}

function formatAuditMessage(event: any) {
  const data = normalizeEventValue(event.value);
  const payload = Array.isArray(data) ? data : [data];
  const eventName = String(payload[0] ?? 'unknown-event');

  switch (eventName) {
    case 'merchant-initialized':
      return 'Merchant initialized on chain.';
    case 'transaction-recorded': {
      const txId = payload[1] ?? 'unknown';
      const amount = Number(payload[2] ?? 0) / 1_000_000;
      const channel = payload[3] ?? 'unknown';
      return `Recorded TX-${String(txId).padStart(3, '0')} for ${amount.toFixed(6)} XLM via ${channel}.`;
    }
    case 'transaction-tagged': {
      const txId = payload[1] ?? 'unknown';
      const categoryId = payload[2] ?? 'unknown';
      return `Tagged TX-${String(txId).padStart(3, '0')} as category ${categoryId}.`;
    }
    case 'transaction-retagged': {
      const txId = payload[1] ?? 'unknown';
      const oldCategory = payload[2] ?? 'unknown';
      const newCategory = payload[3] ?? 'unknown';
      const reason = payload[4] ?? 'no reason provided';
      return `Retagged TX-${String(txId).padStart(3, '0')} from category ${oldCategory} to ${newCategory} (${reason}).`;
    }
    case 'category-created': {
      const categoryId = payload[1] ?? 'unknown';
      const categoryName = payload[2] ?? 'unknown';
      return `Created category ${categoryName} (ID ${categoryId}).`;
    }
    default:
      return `Chain event: ${eventName}`;
  }
}

function parseAuditEvents(events: any[]) {
  return events
    .map((event, index) => ({
      id: event.id ?? `event-${Date.now()}-${index}`,
      message: formatAuditMessage(event),
      timestamp: event.ledgerClosedAt ?? new Date().toISOString(),
    }))
    .reverse();
}

function extractCategoriesFromEvents(events: any[]) {
  const categoryMap = new Map<number, LedgerCategory>();

  events.forEach((event) => {
    const data = normalizeEventValue(event.value);
    const payload = Array.isArray(data) ? data : [data];
    const eventName = String(payload[0] ?? '');

    if (eventName === 'category-created') {
      const categoryId = Number(payload[1]);
      const categoryName = String(payload[2] ?? `Category ${payload[1]}`);
      if (!Number.isNaN(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          name: categoryName,
          color: 'bg-cyan-500',
        });
      }
    }
  });

  return Array.from(categoryMap.values()).sort((a, b) => a.id - b.id);
}

function AppContent() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(initialTransactions);
  const [categories, setCategories] = useState<LedgerCategory[]>(initialCategories);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [sorobanStatus, setSorobanStatus] = useState('Ready to sync with Soroban');
  const [chainTransactionCount, setChainTransactionCount] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [auditEvents, setAuditEvents] = useState<LedgerEvent[]>([]);

  const wallet = useWallet();
  const { initializeMerchant, getTransactionCount, getTransaction, getCategory, getCustomCategory, getEvents, createCategory, recordTransaction, tagTransaction, retagTransaction, sendPayment } = useSoroban();

  const resolveChainCategory = useCallback(
    async (categoryId: number) => {
      if (!wallet.publicKey) return null;
      try {
        const result = await getCustomCategory(wallet.publicKey, categoryId);
        if (result) {
          return {
            id: categoryId,
            name: String(result.name || `Category ${categoryId}`),
            color: 'bg-cyan-500',
          };
        }
      } catch (error) {
        console.warn(`Failed to resolve category ${categoryId}:`, error);
      }
      return null;
    },
    [wallet.publicKey, getCustomCategory]
  );

  const syncChainEvents = useCallback(async () => {
    if (!wallet.publicKey) {
      setSorobanStatus('Connect wallet to sync audit events');
      return;
    }

    try {
      const chainEventsResponse = await getEvents();
      const chainAuditEvents = parseAuditEvents(chainEventsResponse.events || []);
      setAuditEvents(chainAuditEvents);
      setSorobanStatus('Synced on-chain audit events');
    } catch (error) {
      console.warn('Failed to sync chain audit events', error);
      setSorobanStatus('Failed to sync audit events from Soroban');
    }
  }, [wallet.publicKey, getEvents]);

  const syncChainLedger = useCallback(async () => {
    if (!wallet.publicKey) {
      setSorobanStatus('Connect wallet to sync the ledger');
      return;
    }

    setIsSyncing(true);
    try {
      const count = await getTransactionCount(wallet.publicKey);
      if (count === null || count <= 0) {
        setSorobanStatus('No on-chain transactions found');
        setChainTransactionCount(count);
        return;
      }

      const syncedTxs = await Promise.all(
        Array.from({ length: count }, (_, index) => index).map(async (index) => {
          const tx = await getTransaction(wallet.publicKey ?? '', index);
          const category = await getCategory(wallet.publicKey ?? '', index).catch(() => null);
          return {
            id: `TX-${String(index + 1).padStart(3, '0')}`,
            merchant: tx?.merchant_id ? String(tx.merchant_id) : 'Unknown',
            amount: tx?.amount_stroops ? Number(tx.amount_stroops) / 1_000_000 : 0,
            channel: tx?.channel ? String(tx.channel) : 'unknown',
            timestamp: tx?.timestamp_s ? new Date(Number(tx.timestamp_s) * 1000).toISOString().split('T')[0] : '',
            categoryId: category ?? null,
          } as LedgerTransaction;
        })
      );

      const chainEventsResponse = await getEvents();
      const chainAuditEvents = parseAuditEvents(chainEventsResponse.events || []);
      const chainCategories = extractCategoriesFromEvents(chainEventsResponse.events || []);

      setTransactions(syncedTxs);
      setChainTransactionCount(count);
      setSorobanStatus(`Synced ${syncedTxs.length} on-chain transaction(s)`);
      setCategories((prev) => {
        const merged = new Map(prev.map((category) => [category.id, category]));
        chainCategories.forEach((category) => {
          if (!merged.has(category.id)) {
            merged.set(category.id, category);
          }
        });
        return Array.from(merged.values()).sort((a, b) => a.id - b.id);
      });
      setAuditEvents([
        {
          id: `event-${Date.now()}`,
          message: `Synced ${syncedTxs.length} transactions from Soroban`,
          timestamp: new Date().toISOString(),
        },
        ...chainAuditEvents,
      ]);
    } catch (error) {
      console.warn('Failed to sync chain ledger', error);
      setSorobanStatus('Failed to sync ledger from Soroban');
      setAuditEvents((prev) => [
        {
          id: `event-${Date.now()}`,
          message: 'Failed to sync ledger from Soroban',
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setIsSyncing(false);
    }
  }, [wallet.publicKey, getEvents, getTransaction, getTransactionCount, getCategory]);

  const loadTransferHistory = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const response = await apiRequest<{ transfers: Array<{
        id: string;
        recipient_address: string | null;
        recipient_email: string | null;
        amount_xlm: number;
        memo?: string | null;
        status: 'pending' | 'confirmed' | 'failed';
        created_at: string;
      }> }>('/api/transfers/history', {
        token,
      });

      setTransfers(
        response.transfers.map((record) => ({
          id: record.id,
          method: record.recipient_email ? 'email' : 'address',
          recipientEmail: record.recipient_email ?? undefined,
          recipientAddress: record.recipient_address ?? undefined,
          amountXlm: record.amount_xlm,
          memo: record.memo ?? undefined,
          status: record.status,
          createdAt: record.created_at,
        }))
      );
    } catch (error) {
      console.warn('Failed to load transfer history', error);
    }
  }, [token]);

  useEffect(() => {
    const initialize = async () => {
      if (!wallet.connected || !wallet.publicKey) {
        setSorobanStatus('Wallet not connected');
        return;
      }

      try {
        const initResult = await initializeMerchant(wallet.publicKey, true);
        setSorobanStatus(
          initResult.status === 'submitted'
            ? 'Merchant initialized on chain'
            : 'Merchant initialization simulated'
        );
      } catch (error) {
        setSorobanStatus('Merchant already initialized or initialization failed');
      }

      try {
        await syncChainLedger();
      } catch (error) {
        console.warn('Auto sync ledger failed on connect', error);
      }

      if (token) {
        try {
          await loadTransferHistory();
        } catch (error) {
          console.warn('Auto load transfer history failed on connect', error);
        }
      }
    };

    initialize();
  }, [wallet.connected, wallet.publicKey, initializeMerchant, loadTransferHistory, syncChainLedger, token]);

  const handleTagTransaction = async (txId: string, categoryId: number) => {
    const txIndex = transactions.findIndex((transaction) => transaction.id === txId);
    const txNumber = txIndex >= 0 ? txIndex : Number(txId.replace(/^TX-/, '')) - 1;
    const existingTransaction = transactions[txIndex];
    const isRetag = existingTransaction?.categoryId !== null && existingTransaction?.categoryId !== undefined;

    try {
      const result = isRetag
        ? await retagTransaction(wallet.publicKey ?? '', txNumber, categoryId, 'category_change', true)
        : await tagTransaction(wallet.publicKey ?? '', txNumber, categoryId, true);

      setSorobanStatus(
        result.status === 'submitted'
          ? `${isRetag ? 'Retagged' : 'Tagged'} ${txId} on chain under category ${categoryId}`
          : `${isRetag ? 'Simulated on-chain retag' : 'Simulated on-chain tag'} for ${txId}`
      );
    } catch (error) {
      console.warn(
        isRetag ? 'Soroban retag_transaction failed' : 'Soroban tag_transaction failed',
        error
      );
      setSorobanStatus(
        isRetag
          ? 'Retagging failed on chain, local ledger updated instead'
          : 'Tagging failed on chain, local ledger updated instead'
      );
    }

    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === txId ? { ...transaction, categoryId } : transaction
      )
    );

    setAuditEvents((prev) => [
      {
        id: `event-${Date.now()}`,
        message: `${isRetag ? 'Retagged' : 'Tagged'} ${txId} as ${categories.find((cat) => cat.id === categoryId)?.name ?? `Category ${categoryId}`}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleCreateCategory = async (name: string) => {
    const nextCategoryId = categories.length + 1;

    try {
      const result = await createCategory(wallet.publicKey ?? '', nextCategoryId, name, true);
      setSorobanStatus(
        result.status === 'submitted'
          ? `Created category ${name} on chain`
          : `Simulated on-chain category creation for ${name}`
      );
    } catch (error) {
      console.warn('Soroban create_category failed, falling back to local categories.', error);
      setSorobanStatus('Category creation failed on chain, local category added instead');
    }

    setCategories((prev) => [
      ...prev,
      { id: nextCategoryId, name, color: 'bg-cyan-500' },
    ]);

    setAuditEvents((prev) => [
      {
        id: `event-${Date.now()}`,
        message: `Created category ${name}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleAddTransaction = async (
    transaction: Omit<LedgerTransaction, 'id' | 'categoryId'>
  ) => {
    const nextId = `TX-${String(transactions.length + 1).padStart(3, '0')}`;
    const timestampSeconds = Math.floor(new Date(transaction.timestamp).getTime() / 1000);

    try {
      const result = await recordTransaction(
        wallet.publicKey ?? '',
        transaction.amount,
        transaction.channel,
        timestampSeconds,
        true
      );
      setSorobanStatus(
        result.status === 'submitted'
          ? `Recorded ${nextId} on chain`
          : `Simulated on-chain record for ${nextId}`
      );
    } catch (error) {
      console.warn('Soroban record_transaction failed, falling back to local ledger.', error);
      setSorobanStatus('Recording transaction failed on chain, local ledger updated instead');
    }

    setTransactions((prev) => [...prev, { ...transaction, id: nextId, categoryId: null }]);

    setAuditEvents((prev) => [
      {
        id: `event-${Date.now()}`,
        message: `Added transaction ${nextId} for ${transaction.merchant}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleCreateTransfer = async (transfer: Omit<TransferRecord, 'id' | 'status' | 'createdAt'>) => {
    if (!token) {
      throw new Error('Sign in before sending transfers.');
    }

    const pendingTransfer: TransferRecord = {
      id: `TR-${String(transfers.length + 1).padStart(3, '0')}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...transfer,
    };

    setTransfers((prev) => [pendingTransfer, ...prev]);
    setAuditEvents((prev) => [
      {
        id: `event-${Date.now()}`,
        message: transfer.method === 'email'
          ? `Started email transfer to ${transfer.recipientEmail}`
          : `Started transfer to ${transfer.recipientAddress}`,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);

    try {
      const backendResponse = await apiRequest<{
        transferId: string;
        status: 'pending' | 'confirmed' | 'failed';
        recipientAddress?: string | null;
        recipientEmail?: string | null;
      }>('/api/transfers/send', {
        method: 'POST',
        token,
        body: {
          recipientEmail: transfer.recipientEmail,
          recipientAddress: transfer.recipientAddress,
          amountXlm: transfer.amountXlm,
          memo: transfer.memo,
        },
      });

      let finalStatus: TransferRecord['status'] = backendResponse.status || 'pending';

      if (transfer.method !== 'email' && transfer.recipientAddress) {
        const paymentResult = await sendPayment(
          wallet.publicKey ?? '',
          transfer.recipientAddress,
          transfer.amountXlm,
          transfer.memo,
          true
        );

        if (paymentResult.status === 'submitted') {
          finalStatus = 'confirmed';
          setSorobanStatus(`Sent ${transfer.amountXlm.toFixed(4)} XLM to ${transfer.recipientAddress}`);
          await recordTransaction(
            wallet.publicKey ?? '',
            transfer.amountXlm,
            'p2p_transfer',
            Math.floor(Date.now() / 1000),
            true
          );
        } else {
          setSorobanStatus(`Simulated transfer to ${transfer.recipientAddress}`);
        }
      } else {
        setSorobanStatus('Email transfer request saved to backend.');
      }

      setTransfers((prev) =>
        prev.map((record) =>
          record.id === pendingTransfer.id
            ? {
                ...record,
                id: backendResponse.transferId,
                status: finalStatus,
                recipientAddress: backendResponse.recipientAddress ?? record.recipientAddress,
                recipientEmail: backendResponse.recipientEmail ?? record.recipientEmail,
              }
            : record
        )
      );

      setAuditEvents((prev) => [
        {
          id: `event-${Date.now()}`,
          message: transfer.method === 'email'
            ? `Recorded email transfer ${backendResponse.transferId} to ${transfer.recipientEmail}`
            : `Recorded transfer ${backendResponse.transferId} to ${transfer.recipientAddress}`,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);

      await loadTransferHistory();
    } catch (error) {
      console.warn('Transfer failed', error);
      setTransfers((prev) =>
        prev.map((record) =>
          record.id === pendingTransfer.id ? { ...record, status: 'failed' } : record
        )
      );
      setAuditEvents((prev) => [
        {
          id: `event-${Date.now()}`,
          message: `Transfer failed: ${error instanceof Error ? error.message : 'unknown error'}`,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
      setSorobanStatus('Transfer failed. Check the address and wallet connection.');
      throw error;
    }
  };

  const balance = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const taggedCount = useMemo(
    () => transactions.filter((tx) => tx.categoryId !== null).length,
    [transactions]
  );

  if (!user) {
    return <AuthEntry />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-glow backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Audsie</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">SME Blockchain Wallet</h1>
              <p className="mt-2 max-w-2xl text-slate-300">Secure audit-ready transaction workflows powered by Soroban smart contracts.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5 shadow-glow">
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Wallet status</p>
              <h2 className="mt-3 text-xl font-semibold text-white">
                {wallet.connected ? 'Connected' : 'Offline'}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {wallet.connected
                  ? `Merchant ${wallet.publicKey}`
                  : 'Connect the merchant wallet to start recording transactions.'}
              </p>
              <div className="space-y-4">
                <button
                  onClick={wallet.connect}
                  className="mt-5 rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  {wallet.connected ? 'Wallet connected' : 'Connect wallet'}
                </button>
                <button
                  onClick={logout}
                  className="rounded-full border border-white/10 bg-slate-950/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-100"
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </header>

        <nav className="mb-8 grid gap-3 sm:grid-cols-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-3xl border px-5 py-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? 'border-cyan-300 bg-cyan-400/10 text-cyan-100'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300 hover:text-cyan-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="mb-8 rounded-3xl border border-white/10 bg-slate-950/80 p-5 text-sm text-slate-300">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p>{sorobanStatus}</p>
              {chainTransactionCount !== null && (
                <p className="mt-2 text-cyan-300">On-chain transaction count: {chainTransactionCount}</p>
              )}              {user && (
                <p className="mt-2 text-slate-400">Signed in as {user.displayName} ({user.email})</p>
              )}            </div>
            <button
              onClick={syncChainLedger}
              disabled={isSyncing || !wallet.connected}
              className="rounded-3xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700"
            >
              {isSyncing ? 'Syncing...' : 'Sync on-chain ledger'}
            </button>
          </div>
        </div>

        <main>
          {activeTab === 'Dashboard' && (
            <DashboardPanel
              balance={balance}
              xlmToPhp={50}
              transactionCount={transactions.length}
              categoryCount={categories.length}
              taggedCount={taggedCount}
              walletAddress={wallet.publicKey}
            />
          )}
          {activeTab === 'Ledger' && (
            <LedgerWorkspace
              transactions={transactions}
              categories={categories}
              auditEvents={auditEvents}
              onTagTransaction={handleTagTransaction}
              onCreateCategory={handleCreateCategory}
              onAddTransaction={handleAddTransaction}
            />
          )}
          {activeTab === 'Send Money' && (
            <div className="space-y-8">
              <SendMoneyPanel onSend={handleCreateTransfer} />
              <TransferHistory transfers={transfers} />
            </div>
          )}
          {activeTab === 'Export' && (
            <ExportPanel transactions={transactions} categories={categories} />
          )}
        </main>
      </div>
      <MobileNav currentTab={activeTab} onChangeTab={(tab) => setActiveTab(tab as Tab)} />
    </div>
  );
}

function App() {
  return (
    <WalletContextProvider>
      <AppContent />
    </WalletContextProvider>
  );
}

export default App;
