import { useEffect } from 'react';
import { useQRScanner } from '../../hooks/useQRScanner';
import { useQRFormat } from '../../hooks/useQRFormat';
import { GlassCard } from '../common/GlassCard';
import { NeumorphicButton } from '../common/NeumorphicButton';

type QRScannerModalProps = {
  onClose: () => void;
  onDetected: (payload: string) => void;
};

export function QRScannerModal({ onClose, onDetected }: QRScannerModalProps) {
  const {
    videoRef,
    canvasRef,
    status,
    error,
    scannedText,
    startScan,
    stopScan,
  } = useQRScanner();

  const parsed = useQRFormat(scannedText ?? '');

  useEffect(() => {
    startScan();
    return () => {
      stopScan();
    };
  }, [startScan, stopScan]);

  useEffect(() => {
    if (scannedText) {
      onDetected(scannedText);
    }
  }, [scannedText, onDetected]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-xl">
      <GlassCard className="w-full max-w-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">QR scanner</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Scan recipient code</h2>
            <p className="mt-2 text-sm text-slate-400">Point your camera at a Stellar, GCash, or Maya QR code to populate the address automatically.</p>
          </div>
          <button onClick={onClose} className="text-sm font-semibold text-cyan-300 hover:text-cyan-200">Close</button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_240px]">
          <div className="rounded-3xl border border-white/15 bg-slate-950/80 p-4">
            <div className="relative overflow-hidden rounded-3xl bg-black/90">
              <video ref={videoRef} className="h-72 w-full object-cover" autoPlay muted playsInline />
              <canvas ref={canvasRef} className="hidden" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-20 w-20 rounded-full border border-cyan-300/70"></div>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-300">
              <p>Status: {status}</p>
              {error && <p className="text-rose-300">{error}</p>}
              {parsed.format !== 'unknown' && (
                <p className="text-emerald-300">Detected format: {parsed.format}</p>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-white/15 bg-slate-950/80 p-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Detected payload</p>
              <p className="mt-2 text-sm text-slate-300 break-words">{scannedText || 'Waiting for QR code...'}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-300/80">Parsed address</p>
              <p className="mt-2 text-sm text-white break-words">{parsed.extractedAddress || 'No address detected yet'}</p>
            </div>
            <NeumorphicButton type="button" onClick={() => stopScan()} className="w-full">
              Stop scanning
            </NeumorphicButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
