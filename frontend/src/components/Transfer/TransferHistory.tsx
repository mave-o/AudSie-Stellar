import { TransferRecord } from './types';
import { GlassCard } from '../common/GlassCard';

type TransferHistoryProps = {
  transfers: TransferRecord[];
};

const statusStyles: Record<TransferRecord['status'], string> = {
  pending: 'bg-amber-500/15 text-amber-300',
  confirmed: 'bg-emerald-500/15 text-emerald-300',
  failed: 'bg-rose-500/15 text-rose-300',
};

export function TransferHistory({ transfers }: TransferHistoryProps) {
  return (
    <GlassCard className="p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Transfer history</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Recent transfers</h2>
        </div>
        <p className="text-sm text-slate-400">Showing {transfers.length} most recent</p>
      </div>

      <div className="space-y-4">
        {transfers.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 px-5 py-8 text-center text-sm text-slate-400">
            No transfers yet. Send a payment to get started.
          </div>
        ) : (
          transfers.map((transfer) => (
            <div key={transfer.id} className="rounded-3xl border border-white/10 bg-slate-950/70 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-slate-300">{transfer.method === 'email' ? transfer.recipientEmail : transfer.recipientAddress}</p>
                  <p className="mt-1 text-lg font-semibold text-white">{transfer.amountXlm.toFixed(4)} XLM</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[transfer.status]}`}>
                  {transfer.status}
                </span>
              </div>
              <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                <p>{transfer.memo || 'No memo provided'}</p>
                <p>{new Date(transfer.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}
