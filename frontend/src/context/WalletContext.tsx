import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

declare global {
  interface Window {
    freighterApi?: {
      getPublicKey: () => Promise<string>;
      getNetwork: () => Promise<string>;
    };
  }
}

const DEFAULT_PUBLIC_KEY = import.meta.env.VITE_WALLET_PUBLIC_KEY ??
  'GDEYAQ3D32J3MCTBJBPJLJ5OZNXDADJ7JB2XG4YKYJLCTX2QORFAXZNT';

const STORAGE_KEY = 'audsie-wallet-public-key';

type WalletContextValue = {
  publicKey: string | null;
  connected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export function WalletContextProvider({ children }: { children: ReactNode }) {
  const [publicKey, setPublicKey] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPublicKey(saved);
    }
  }, []);

  async function connect() {
    try {
      if (window.freighterApi) {
        const key = await window.freighterApi.getPublicKey();
        setPublicKey(key);
        localStorage.setItem(STORAGE_KEY, key);
        return;
      }
    } catch (error) {
      console.warn('Freighter wallet connection failed, falling back to default wallet.', error);
    }

    setPublicKey(DEFAULT_PUBLIC_KEY);
    localStorage.setItem(STORAGE_KEY, DEFAULT_PUBLIC_KEY);
  }

  function disconnect() {
    setPublicKey(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <WalletContext.Provider value={{ publicKey, connected: !!publicKey, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletContextProvider');
  }
  return context;
}
