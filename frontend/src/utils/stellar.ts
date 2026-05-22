export const SOROBAN_RPC_URL = import.meta.env.VITE_SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org';
export const HORIZON_URL = import.meta.env.VITE_HORIZON_URL ?? 'https://horizon-testnet.stellar.org';
export const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID ?? '';

export function formatPublicKey(publicKey: string) {
  return publicKey.length > 12 ? `${publicKey.slice(0, 6)}...${publicKey.slice(-6)}` : publicKey;
}
