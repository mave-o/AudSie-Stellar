import React, { useState } from 'react';
import { Keypair } from '@stellar/stellar-sdk';
import { useWallet } from '../context/WalletContext';
import { stellarUtils } from '../utils/stellar';
import { Key, Copy, CheckCircle } from 'lucide-react';

export const WalletSetupScreen: React.FC = () => {
  const { setKeypair, setMerchantName } = useWallet();
  const [step, setStep] = useState<'name' | 'create' | 'recovery' | 'fund' | 'complete'>('name');
  const [name, setName] = useState('');
  const [generatedKeypair, setGeneratedKeypair] = useState<Keypair | null>(null);
  const [fundingStatus, setFundingStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleCreateWallet = () => {
    if (!name.trim()) {
      alert('Please enter your merchant name');
      return;
    }
    setMerchantName(name);
    setStep('create');
  };

  const handleGenerateKeypair = () => {
    const kp = stellarUtils.createKeypair();
    setGeneratedKeypair(kp);
    setStep('recovery');
  };

  const handleCopySecret = () => {
    if (generatedKeypair) {
      navigator.clipboard.writeText(generatedKeypair.secret());
      alert('Secret key copied! Store it safely.');
    }
  };

  const handleFundAccount = async () => {
    if (!generatedKeypair) return;
    
    setFundingStatus('loading');
    try {
      const success = await stellarUtils.fundAccountViaFriendbot(generatedKeypair.publicKey());
      if (success) {
        setFundingStatus('success');
        setKeypair(generatedKeypair);
        setTimeout(() => setStep('complete'), 1500);
      } else {
        setFundingStatus('error');
      }
    } catch (error) {
      console.error(error);
      setFundingStatus('error');
    }
  };

  const handleCopyPublicKey = () => {
    if (generatedKeypair) {
      navigator.clipboard.writeText(generatedKeypair.publicKey());
      alert('Public key copied!');
    }
  };

  if (step === 'complete') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Wallet Ready!</h2>
        <p className="text-gray-600 mb-4">Your Stellar wallet has been created and funded.</p>
        <p className="text-sm text-gray-500">
          You can now receive payments and start using Audsie.
        </p>
      </div>
    );
  }

  if (step === 'name') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Welcome to Audsie</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Merchant Name
            </label>
            <input
              type="text"
              placeholder="e.g., Maria's Sari-Sari Store"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
          <button
            onClick={handleCreateWallet}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
          >
            Create Wallet
          </button>
        </div>
      </div>
    );
  }

  if (step === 'create') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Generate Your Keys</h2>
        <p className="text-gray-600 mb-6">
          Click below to generate your Stellar keypair. Your secret key will never leave your device.
        </p>
        <button
          onClick={handleGenerateKeypair}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center space-x-2 transition"
        >
          <Key className="w-5 h-5" />
          <span>Generate Keypair</span>
        </button>
      </div>
    );
  }

  if (step === 'recovery' && generatedKeypair) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Save Your Secret Key</h2>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-red-800 font-semibold">⚠️ IMPORTANT</p>
          <p className="text-sm text-red-700 mt-2">
            Save your secret key in a safe place. Do not share it with anyone. You will need it to sign transactions.
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <label className="text-sm font-semibold text-gray-700 block mb-2">Secret Key</label>
          <div className="flex items-center space-x-2">
            <input
              type="password"
              value={generatedKeypair.secret()}
              readOnly
              className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm font-mono"
            />
            <button
              onClick={handleCopySecret}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
              title="Copy to clipboard"
            >
              <Copy className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <label className="text-sm font-semibold text-gray-700 block mb-2">Public Key</label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={generatedKeypair.publicKey()}
              readOnly
              className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm font-mono"
            />
            <button
              onClick={handleCopyPublicKey}
              className="p-2 hover:bg-gray-200 rounded-lg transition"
              title="Copy to clipboard"
            >
              <Copy className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <button
          onClick={() => setStep('fund')}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition"
        >
          Continue to Funding
        </button>
      </div>
    );
  }

  if (step === 'fund' && generatedKeypair) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-6">Fund Your Wallet</h2>
        <p className="text-gray-600 mb-6">
          Click below to fund your wallet with 10,000 XLM (testnet). This is free and takes a few seconds.
        </p>

        <button
          onClick={handleFundAccount}
          disabled={fundingStatus === 'loading'}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition"
        >
          {fundingStatus === 'loading' ? 'Funding...' : 'Fund My Account (Testnet)'}
        </button>

        {fundingStatus === 'error' && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">
              ❌ Funding failed. Please try again or check your internet connection.
            </p>
          </div>
        )}

        {fundingStatus === 'success' && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              ✓ Account funded successfully! Your wallet is ready to use.
            </p>
          </div>
        )}
      </div>
    );
  }

  return null;
};
