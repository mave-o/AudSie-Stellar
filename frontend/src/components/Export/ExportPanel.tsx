import jsPDF from 'jspdf';
import { LedgerCategory, LedgerTransaction } from '../Ledger/types';

type Props = {
  transactions: LedgerTransaction[];
  categories: LedgerCategory[];
};

export function ExportPanel({ transactions, categories }: Props) {
  const createCsv = () => {
    const headers = ['ID', 'Merchant', 'Amount', 'Channel', 'Timestamp', 'Category'];
    const rows = transactions.map((tx) => [
      tx.id,
      tx.merchant,
      tx.amount.toFixed(2),
      tx.channel,
      tx.timestamp,
      categories.find((category) => category.id === tx.categoryId)?.name ?? 'Uncategorized',
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'audsie-audit-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const createPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    doc.setFontSize(18);
    doc.text('Audsie Audit Report', 40, 50);
    doc.setFontSize(11);
    doc.text(`Transactions: ${transactions.length}`, 40, 74);
    doc.text(`Categories: ${categories.length}`, 40, 90);

    transactions.slice(0, 15).forEach((tx, index) => {
      const y = 120 + index * 22;
      doc.text(`${tx.id} | ${tx.merchant} | ${tx.amount.toFixed(2)} XLM | ${tx.channel} | ${tx.timestamp}`, 40, y);
    });

    doc.save('audsie-audit-report.pdf');
  };

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-glow backdrop-blur-xl">
        <h2 className="text-2xl font-semibold text-white">Export Reports</h2>
        <p className="mt-3 text-slate-400">Generate audit-ready reports for your merchant ledger in PDF or CSV format.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={createPdf}
          className="rounded-3xl bg-cyan-500 px-5 py-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Export PDF
        </button>
        <button
          onClick={createCsv}
          className="rounded-3xl bg-white/10 px-5 py-4 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          Download CSV
        </button>
      </div>
    </section>
  );
}
