import React from 'react';
import { useWallet } from '../context/WalletContext';
import { Wallet } from 'lucide-react';

export const Navigation: React.FC = () => {
  const { keypair, merchantName } = useWallet();

  return (
    <nav className="bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Wallet className="w-6 h-6" />
            <h1 className="text-2xl font-bold">Audsie</h1>
          </div>
          <div className="text-sm">
            {keypair && merchantName && (
              <span>Welcome, {merchantName} 👋</span>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
