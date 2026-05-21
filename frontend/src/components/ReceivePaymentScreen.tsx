import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useWallet } from '../context/WalletContext';
import { Download, Copy } from 'lucide-react';

export const ReceivePaymentScreen: React.FC = () => {
  const { keypair, merchantName } = useWallet();
  const [qrValue, setQrValue] = useState<string>('');

  useEffect(() => {
    if (keypair) {
      // Create Stellar payment URI
      const paymentUri = `web+stellar:pay?destination=${keypair.publicKey()}&amount=&asset_code=native`;
      setQrValue(paymentUri);
    }
  }, [keypair]);

  const handleCopyAddress = () => {
    if (keypair) {
      navigator.clipboard.writeText(keypair.publicKey());
      alert('Public key copied to clipboard!');
    }
  };

  const handleDownloadQR = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `${merchantName || 'Audsie'}_QR_Code.png`;
      link.click();
    }
  };

  if (!keypair) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Please set up your wallet first</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6 text-center">Receive Payment</h2>
      
      {qrValue && (
        <div className="flex justify-center mb-6">
          <div className="bg-white p-4 rounded-lg border-4 border-gray-200">
            <QRCodeSVG
              value={qrValue}
              size={256}
              level="H"
              includeMargin={true}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="text-sm font-semibold text-gray-700 block mb-2">
            Your Public Key
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={keypair.publicKey()}
              readOnly
              className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm font-mono"
            />
            <button
              onClick={handleCopyAddress}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
              title="Copy to clipboard"
            >
              <Copy className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <button
          onClick={handleDownloadQR}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition"
        >
          <Download className="w-5 h-5" />
          <span>Download QR Code</span>
        </button>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 Tip: Share this QR code or public key with customers to receive payments. They can scan it with any Stellar wallet app.
          </p>
        </div>
      </div>
    </div>
  );
};
