type DashboardPanelProps = {
  balance: number;
  xlmToPhp: number;
  transactionCount: number;
  categoryCount: number;
  taggedCount: number;
  walletAddress: string | null;
};

export function DashboardPanel({
  balance,
  xlmToPhp,
  transactionCount,
  categoryCount,
  taggedCount,
  walletAddress,
}: DashboardPanelProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-glow backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Balance</p>
            <p className="mt-3 text-5xl font-semibold text-white">{balance.toFixed(2)} XLM</p>
          </div>
          <div className="rounded-3xl bg-white/5 px-4 py-3 text-sm text-slate-200">
            Estimated PHP value: ₱{(balance * xlmToPhp).toLocaleString('en-PH')}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <p className="text-sm text-slate-400">Transactions</p>
          <p className="mt-4 text-3xl font-semibold text-white">{transactionCount}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <p className="text-sm text-slate-400">Categories</p>
          <p className="mt-4 text-3xl font-semibold text-white">{categoryCount}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <p className="text-sm text-slate-400">Tagged transactions</p>
          <p className="mt-4 text-3xl font-semibold text-white">{taggedCount}</p>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-8">
        <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Wallet</p>
        <p className="mt-3 text-lg font-semibold text-white">
          {walletAddress ?? 'No wallet connected'}
        </p>
        <p className="mt-2 text-sm text-slate-400">Connected merchant wallet used for Soroban contract operations.</p>
      </div>
    </section>
  );
}
