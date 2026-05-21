import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { generateAuditReportPDF } from '../utils/pdf';
import { Download, Calendar } from 'lucide-react';

export const ExportReportScreen: React.FC = () => {
  const { keypair, merchantName, transactions } = useWallet();
  const [dateRange, setDateRange] = useState<'all' | 'month' | 'quarter' | 'custom'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleExportPDF = async () => {
    if (!keypair || transactions.length === 0) {
      alert('No transactions to export');
      return;
    }

    try {
      const formattedTransactions = transactions.map((tx, index) => ({
        id: `${index}`,
        date: new Date(tx.timestamp * 1000).toLocaleDateString(),
        amount: parseFloat(tx.amount) / 10_000_000, // Convert stroops to XLM
        category: tx.category || 'Uncategorized',
        channel: tx.channel,
        txHash: tx.hash || `tx${index}`,
        verified: true,
      }));

      await generateAuditReportPDF(merchantName, keypair.publicKey(), formattedTransactions);
      alert('PDF exported successfully!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting PDF');
    }
  };

  if (!keypair) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please set up your wallet first</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
        <Calendar className="w-6 h-6" />
        <span>Export Audit Report</span>
      </h2>

      <div className="space-y-6">
        {/* Date Range Selection */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <label className="block text-sm font-semibold text-gray-700 mb-4">
            Select Date Range
          </label>
          <div className="space-y-3">
            <label className="flex items-center space-x-3">
              <input
                type="radio"
                name="dateRange"
                value="all"
                checked={dateRange === 'all'}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-gray-700">All Transactions</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="radio"
                name="dateRange"
                value="month"
                checked={dateRange === 'month'}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-gray-700">Last 30 Days</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="radio"
                name="dateRange"
                value="quarter"
                checked={dateRange === 'quarter'}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-gray-700">Last 90 Days</span>
            </label>
            <label className="flex items-center space-x-3">
              <input
                type="radio"
                name="dateRange"
                value="custom"
                checked={dateRange === 'custom'}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-gray-700">Custom Range</span>
            </label>
          </div>
        </div>

        {/* Custom Date Range */}
        {dateRange === 'custom' && (
          <div className="bg-gray-50 p-6 rounded-lg space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>
          </div>
        )}

        {/* Report Preview */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-3">Report Summary</h3>
          <div className="space-y-2 text-sm">
            <p className="text-gray-600">
              <strong>Total Transactions:</strong> {transactions.length}
            </p>
            <p className="text-gray-600">
              <strong>Total Amount:</strong> ₱{transactions.length > 0 ? '0.00' : '0.00'}
            </p>
            <p className="text-gray-600">
              <strong>Period:</strong> {dateRange === 'custom' ? `${startDate} to ${endDate}` : 'All time'}
            </p>
          </div>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExportPDF}
          disabled={transactions.length === 0}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition"
        >
          <Download className="w-5 h-5" />
          <span>Download PDF Report</span>
        </button>

        {transactions.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              ⚠️ No transactions found. Once you receive payments, you'll be able to export a report.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
