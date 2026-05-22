import { useMemo, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { LedgerCategory, LedgerEvent, LedgerTransaction } from './types';
import { TransactionCard } from './TransactionCard';
import { CategoryBucket } from './CategoryBucket';
import { AuditLog } from './AuditLog';

type Props = {
  transactions: LedgerTransaction[];
  categories: LedgerCategory[];
  auditEvents: LedgerEvent[];
  onTagTransaction: (txId: string, categoryId: number) => Promise<void>;
  onCreateCategory: (name: string) => void;
  onAddTransaction: (transaction: Omit<LedgerTransaction, 'id' | 'categoryId'>) => Promise<void>;
};

export function LedgerWorkspace({
  transactions,
  categories,
  auditEvents,
  onTagTransaction,
  onCreateCategory,
  onAddTransaction,
}: Props) {
  const uncategorized = useMemo(
    () => transactions.filter((transaction) => transaction.categoryId === null),
    [transactions]
  );

  const categorized = useMemo(
    () => transactions.filter((transaction) => transaction.categoryId !== null),
    [transactions]
  );

  const [merchant, setMerchant] = useState('New Merchant');
  const [amount, setAmount] = useState('0');
  const [channel, setChannel] = useState('Mobile');

  const categoryCounts = useMemo(
    () =>
      categories.map((category) => ({
        category,
        count: transactions.filter((tx) => tx.categoryId === category.id).length,
      })),
    [categories, transactions]
  );

  const handleAddTransaction = () => {
    if (!merchant.trim() || !amount) return;
    onAddTransaction({
      merchant: merchant.trim(),
      amount: Number(amount),
      channel,
      timestamp: new Date().toISOString().split('T')[0],
    });
    setMerchant('');
    setAmount('0');
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <section className="space-y-6">
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-glow backdrop-blur-xl">
          <h2 className="text-2xl font-semibold text-white">Audit Workspace</h2>
          <p className="mt-3 text-slate-400">Drag transactions into categories to create a verifiable audit trail.</p>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
            <h3 className="text-xl font-semibold text-white">Incoming transactions</h3>
            <div className="mt-5 space-y-4">
              {uncategorized.length > 0 ? (
                uncategorized.map((transaction) => (
                  <TransactionCard key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <p className="text-slate-400">No uncategorized transactions. Drag a category onto an item to tag it.</p>
              )}
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              {categoryCounts.map(({ category, count }) => (
                <CategoryBucket
                  key={category.id}
                  category={category}
                  count={count}
                  onDrop={(categoryId, txId) => onTagTransaction(txId, categoryId)}
                />
              ))}
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
              <h3 className="text-xl font-semibold text-white">Create new transaction</h3>
              <div className="mt-5 grid gap-4 lg:grid-cols-4">
                <input
                  value={merchant}
                  onChange={(event) => setMerchant(event.target.value)}
                  placeholder="Merchant name"
                  className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300"
                />
                <input
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  type="number"
                  step="0.01"
                  placeholder="Amount"
                  className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300"
                />
                <select
                  value={channel}
                  onChange={(event) => setChannel(event.target.value)}
                  className="rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300"
                >
                  <option>Mobile</option>
                  <option>POS</option>
                  <option>Bank</option>
                  <option>Invoice</option>
                </select>
                <button
                  onClick={async () => {
                    await handleAddTransaction();
                  }}
                  className="rounded-3xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Add Transaction
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
              <h3 className="text-xl font-semibold text-white">Add a new category</h3>
              <CategoryForm onCreateCategory={onCreateCategory} />
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
            <h3 className="text-xl font-semibold text-white">Categorized transactions</h3>
            <div className="mt-5 space-y-4">
              {categorized.length > 0 ? (
                categorized.map((transaction) => {
                  const category = categories.find((cat) => cat.id === transaction.categoryId);
                  return (
                    <TransactionCard
                      key={transaction.id}
                      transaction={transaction}
                      categoryName={category?.name}
                    />
                  );
                })
              ) : (
                <p className="text-slate-400">No categorized transactions yet. Drag an uncategorized transaction into a category to tag it.</p>
              )}
            </div>
          </div>

          <AuditLog auditEvents={auditEvents} />
        </div>
      </section>
    </DndProvider>
  );
}

function CategoryForm({ onCreateCategory }: { onCreateCategory: (name: string) => void }) {
  const [name, setName] = useState('');

  return (
    <div className="mt-5 flex flex-col gap-4 sm:flex-row">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Category name"
        className="flex-1 rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300"
      />
      <button
        onClick={() => {
          if (!name.trim()) return;
          onCreateCategory(name.trim());
          setName('');
        }}
        className="rounded-3xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        Add category
      </button>
    </div>
  );
}
