import { useDrag } from 'react-dnd';
import { LedgerTransaction } from './types';

type Props = {
  transaction: LedgerTransaction;
  categoryName?: string;
};

export function TransactionCard({ transaction, categoryName }: Props) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TRANSACTION',
    item: { id: transaction.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`rounded-3xl border border-white/10 bg-slate-950/80 p-4 shadow-sm transition ${
        isDragging ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{transaction.channel}</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{transaction.merchant}</h3>
        </div>
        <p className="text-lg font-semibold text-cyan-300">{transaction.amount.toFixed(2)} XLM</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <span>{transaction.timestamp}</span>
        <span className="rounded-full bg-white/5 px-2 py-1">TX {transaction.id}</span>
        {categoryName && (
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-300">
            {categoryName}
          </span>
        )}
      </div>
    </div>
  );
}
