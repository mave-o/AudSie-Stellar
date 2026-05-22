/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly VITE_SOROBAN_RPC_URL: string;
    readonly VITE_HORIZON_URL: string;
    readonly VITE_CONTRACT_ID: string;
    readonly VITE_XLM_TO_PHP: string;
    readonly VITE_MERCHANT_SECRET: string;
    readonly VITE_WALLET_PUBLIC_KEY: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export {};
