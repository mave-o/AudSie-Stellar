export type TransferMethod = 'email' | 'address' | 'qr';

export type TransferRecord = {
  id: string;
  method: TransferMethod;
  recipientEmail?: string;
  recipientAddress?: string;
  amountXlm: number;
  memo?: string;
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: string;
};
