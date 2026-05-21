import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Keypair } from '@stellar/stellar-sdk';

interface WalletContextType {
  keypair: Keypair | null;
  setKeypair: (keypair: Keypair | null) => void;
  merchantName: string;
  setMerchantName: (name: string) => void;
  balance: string;
  setBalance: (balance: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  transactions: any[];
  setTransactions: (transactions: any[]) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [keypair, setKeypair] = useState<Keypair | null>(() => {
    const stored = localStorage.getItem('audsie.keypair');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        return Keypair.fromSecret(data.secretKey);
      } catch (error) {
        console.error('Error loading keypair from storage:', error);
        return null;
      }
    }
    return null;
  });

  const [merchantName, setMerchantName] = useState<string>(() => {
    return localStorage.getItem('audsie.merchantName') || '';
  });

  const [balance, setBalance] = useState<string>('0');
  const [loading, setLoading] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<any[]>([]);

  const handleSetKeypair = (kp: Keypair | null) => {
    setKeypair(kp);
    if (kp) {
      localStorage.setItem('audsie.keypair', JSON.stringify({
        publicKey: kp.publicKey(),
        secretKey: kp.secret(),
      }));
    } else {
      localStorage.removeItem('audsie.keypair');
    }
  };

  const handleSetMerchantName = (name: string) => {
    setMerchantName(name);
    localStorage.setItem('audsie.merchantName', name);
  };

  const value: WalletContextType = {
    keypair,
    setKeypair: handleSetKeypair,
    merchantName,
    setMerchantName: handleSetMerchantName,
    balance,
    setBalance,
    loading,
    setLoading,
    transactions,
    setTransactions,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
