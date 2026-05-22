export type LedgerCategory = {
  id: number;
  name: string;
  color: string;
};

export type LedgerTransaction = {
  id: string;
  merchant: string;
  amount: number;
  channel: string;
  timestamp: string;
  categoryId: number | null;
};

export type LedgerEvent = {
  id: string;
  message: string;
  timestamp: string;
};
