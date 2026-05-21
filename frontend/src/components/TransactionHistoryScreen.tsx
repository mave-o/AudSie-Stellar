import React, { useEffect, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { stellarUtils } from '../utils/stellar';
import { ExternalLink, RefreshCw } from 'lucide-react';

export const TransactionHistoryScreen: React.FC = () => {
  const { keypair, transactions, setTransactions, loading, setLoading } = useWallet();
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  useEffect(() => {
    if (keypair) {
      refreshTransactions();
    }
  }, [keypair]);

  const refreshTransactions = async () => {
    if (!keypair) return;
    setLoading(true);
    try {
      const txs = await stellarUtils.getTransactionHistory(keypair.publicKey(), 50);
      setTransactions(
        txs.map((tx: any) => ({
          hash: tx.hash,
          timestamp: new Date(tx.created_at).getTime() / 1000,
          amount: tx.type === 'payment' ? parseInt(tx.amount_in || tx.amount) : 0,
          source: tx.source_account,
          destination: tx.source_account, // Simplified for MVP
          channel: 'stellar',
          category: 'Revenue', // Default category
        }))
      );
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortedTransactions = [...transactions].sort((a, b) => {
    if (sortBy === 'date') {
      return b.timestamp - a.timestamp;
    } else {
      return b.amount - a.amount;
    }
  });

  if (!keypair) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please set up your wallet first</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Transaction History</h2>
        <button
          onClick={refreshTransactions}
          disabled={loading}
          className="p-2 hover:bg-gray-100 rounded-lg transition disabled:opacity-50"
          title="Refresh transactions"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Sort Options */}
      <div className="mb-6 flex space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="radio"
            name="sortBy"
            value="date"
            checked={sortBy === 'date'}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-gray-700">Sort by Date</span>
        </label>
        <label className="flex items-center space-x-2">
          <input
            type="radio"
            name="sortBy"
            value="amount"
            checked={sortBy === 'amount'}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-gray-700">Sort by Amount</span>
        </label>
      </div>

      {/* Transactions List */}
      {sortedTransactions.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No transactions yet</p>
          <p className="text-sm text-gray-400">
            Transactions will appear here once you receive payments
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {sortedTransactions.map((tx, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition">
              <div className="flex items-center justify-between mb-2">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {new Date(tx.timestamp * 1000).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">{tx.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-indigo-600">
                    +{(tx.amount / 10_000_000).toFixed(7)} XLM
                  </p>
                  <p className="text-sm text-gray-600">
                    ₱{((tx.amount / 10_000_000) * 50).toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-xs text-gray-500 font-mono">{tx.hash.slice(0, 16)}...</span>
                <a
                  href={stellarUtils.getExplorerUrl(tx.hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-700 inline-flex items-center space-x-1"
                >
                  <span className="text-xs">Verify</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
