import { useEffect, useState } from 'react';

export function useWallet() {
  const [publicKey, setPublicKey] = useState<string | null>(null);

  useEffect(() => {
    // Placeholder: replace with wallet connection / key management
    setPublicKey(null);
  }, []);

  return {
    publicKey,
    connected: !!publicKey,
    connect: () => {
      /* connect wallet */
    },
  };
}
