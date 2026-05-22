import { useDrop } from 'react-dnd';
import { LedgerCategory } from './types';

type Props = {
  category: LedgerCategory;
  count: number;
  onDrop: (categoryId: number, txId: string) => void;
};

export function CategoryBucket({ category, count, onDrop }: Props) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'TRANSACTION',
    drop: (item: { id: string }) => {
      onDrop(category.id, item.id);
      return { categoryId: category.id };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  return (
    <div
      ref={drop}
      className={`rounded-3xl border p-6 transition ${
        isOver ? 'border-cyan-300 bg-cyan-400/10' : 'border-white/10 bg-slate-950/80'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">{category.name}</p>
          <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold text-white ${category.color}`}>
            {count} items
          </div>
        </div>
        <div className={`h-10 w-10 rounded-2xl ${category.color} bg-opacity-20`} />
      </div>
      <p className="mt-5 text-sm text-slate-400">Drag a transaction here to tag it.</p>
    </div>
  );
}
