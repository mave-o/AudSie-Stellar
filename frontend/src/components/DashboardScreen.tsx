import React, { useEffect, useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { stellarUtils } from '../utils/stellar';
import { Wallet, TrendingUp, RefreshCw } from 'lucide-react';

export const DashboardScreen: React.FC = () => {
  const { keypair, merchantName, balance, setBalance, loading, setLoading } = useWallet();
  const [balanceInPHP, setBalanceInPHP] = useState('0');

  useEffect(() => {
    if (keypair) {
      refreshBalance();
    }
  }, [keypair]);

  const refreshBalance = async () => {
    if (!keypair) return;
    setLoading(true);
    try {
      const xlmBalance = await stellarUtils.getBalance(keypair.publicKey());
      setBalance(xlmBalance);
      setBalanceInPHP(stellarUtils.xlmToPhp(parseFloat(xlmBalance)).toFixed(2));
    } catch (error) {
      console.error('Error refreshing balance:', error);
    } finally {
      setLoading(false);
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
    <div className="space-y-6">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg shadow-lg p-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold opacity-90">Your Balance</h2>
          <button
            onClick={refreshBalance}
            disabled={loading}
            className="p-2 hover:bg-indigo-500 rounded-lg transition disabled:opacity-50"
            title="Refresh balance"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <div className="space-y-2">
          <div>
            <p className="text-4xl font-bold">₱{balanceInPHP}</p>
            <p className="text-sm opacity-75">{balance} XLM</p>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-3 mb-3">
            <Wallet className="w-6 h-6 text-indigo-600" />
            <h3 className="font-semibold text-gray-700">Merchant</h3>
          </div>
          <p className="text-sm text-gray-600">{merchantName}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-3 mb-3">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <h3 className="font-semibold text-gray-700">Network</h3>
          </div>
          <p className="text-sm text-gray-600">Stellar Testnet</p>
        </div>
      </div>

      {/* Quick Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Use the "Receive Payment" screen to generate a QR code and start receiving payments from customers.
        </p>
      </div>
    </div>
  );
};
