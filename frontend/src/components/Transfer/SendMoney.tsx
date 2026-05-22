import { FormEvent, useMemo, useState } from 'react';
import { GlassCard } from '../common/GlassCard';
import { NeumorphicButton } from '../common/NeumorphicButton';
import { QRScannerModal } from '../QRScanner/QRScannerModal';
import { parseQrString, useQRFormat } from '../../hooks/useQRFormat';
import type { TransferRecord, TransferMethod } from './types';

const methodLabels: Record<TransferMethod, string> = {
  email: 'Email',
  address: 'Stellar address',
  qr: 'Scan QR',
};

type SendMoneyPanelProps = {
  onSend: (transfer: Omit<TransferRecord, 'id' | 'status' | 'createdAt'>) => Promise<void>;
};

export function SendMoneyPanel({ onSend }: SendMoneyPanelProps) {
  const [method, setMethod] = useState<TransferMethod>('email');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qrData = useQRFormat(recipientAddress);
  const addressHint = method === 'qr' ? 'Scanned address appears here' : 'G... Stellar address';

  const selectedLabel = useMemo(() => methodLabels[method], [method]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const amountXlm = Number(amount);
    if (amountXlm <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    if (method === 'email' && !recipientEmail.trim()) {
      setError('Recipient email is required for email transfers.');
      return;
    }

    if (method !== 'email' && !recipientAddress.trim()) {
      setError('Recipient address is required for address and QR transfers.');
      return;
    }

    try {
      await onSend({
        method,
        recipientEmail: method === 'email' ? recipientEmail.trim() : undefined,
        recipientAddress: method !== 'email' ? recipientAddress.trim() : undefined,
        amountXlm,
        memo: memo.trim() || undefined,
      });

      setRecipientEmail('');
      setRecipientAddress('');
      setAmount('');
      setMemo('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not send transfer.');
    }
  };

  const handleScanSuccess = (payload: string) => {
    const parsed = parseQrString(payload);
    setRecipientAddress(parsed.extractedAddress ?? payload);
    setIsScannerOpen(false);
  };

  return (
    <GlassCard className="p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Send money</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Peer-to-peer transfer</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">Send XLM across Audsie or to any Stellar wallet using email or QR scan.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['email', 'address', 'qr'] as TransferMethod[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMethod(option)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                method === option
                  ? 'bg-cyan-400 text-slate-950'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300 hover:text-cyan-100'
              }`}
            >
              {methodLabels[option]}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {method === 'email' && (
          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Recipient email</span>
            <input
              value={recipientEmail}
              onChange={(event) => setRecipientEmail(event.target.value)}
              type="email"
              className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
              placeholder="maria@sarisar.com"
              required
            />
          </label>
        )}

        {(method === 'address' || method === 'qr') && (
          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Recipient Stellar address</span>
            <div className="flex gap-3">
              <input
                value={recipientAddress}
                onChange={(event) => setRecipientAddress(event.target.value)}
                className="flex-1 rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                placeholder={addressHint}
              />
              {method === 'qr' && (
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(true)}
                  className="inline-flex items-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  Scan QR
                </button>
              )}
            </div>
            {qrData.format !== 'unknown' && (
              <p className="mt-2 text-sm text-emerald-300">Detected {qrData.format} address.</p>
            )}
          </label>
        )}

        {method === 'email' && (
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-slate-300">
            <p className="font-medium text-slate-100">Email route is available in the transfer history, but the decentralized address conversion is only supported for on-chain address or QR transfers in this demo.</p>
          </div>
        )}

        <label className="block text-sm text-slate-300">
          <span className="mb-2 block">Amount (XLM)</span>
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            type="number"
            step="0.0001"
            min="0"
            className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
            placeholder="0.0000"
            required
          />
        </label>

        <label className="block text-sm text-slate-300">
          <span className="mb-2 block">Memo (optional)</span>
          <input
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
            className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
            placeholder="Payment for goods"
          />
        </label>

        {error && <p className="text-sm text-rose-300">{error}</p>}

        <NeumorphicButton type="submit" variant="primary" className="w-full">
          Send money
        </NeumorphicButton>
      </form>

      {isScannerOpen && (
        <QRScannerModal
          onClose={() => setIsScannerOpen(false)}
          onDetected={handleScanSuccess}
        />
      )}
    </GlassCard>
  );
}
