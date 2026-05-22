import { FormEvent, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { formatPublicKey } from '../../utils/stellar';
import { NeumorphicButton } from '../common/NeumorphicButton';

type LoginProps = {
  onSwitchToRegister?: () => void;
  onSwitchToReset?: () => void;
};

export function LoginScreen({ onSwitchToRegister, onSwitchToReset }: LoginProps) {
  const { login, loading } = useAuth();
  const { publicKey, connected, connect } = useWallet();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    try {
      await login(email.trim(), password, rememberMe);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] border border-white/15 bg-slate-950/70 p-6">
        <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Audsie login</p>
        <h2 className="mt-3 text-3xl font-semibold text-white">Secure sign in</h2>
        <p className="mt-2 text-sm text-slate-300">Use your email and password to access merchant features.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-[24px] border border-white/10 bg-slate-950/70 p-6">
        <label className="block text-sm text-slate-300">
          <span className="mb-2 block">Email address</span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
            placeholder="juan@example.com"
            required
          />
        </label>

        <label className="block text-sm text-slate-300">
          <span className="mb-2 block">Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
            placeholder="Enter your password"
            required
          />
        </label>

        {error && <p className="text-sm text-rose-300">{error}</p>}

        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-400 focus:ring-cyan-300"
            />
            Remember me
          </label>
        </div>

        <NeumorphicButton type="submit" variant="primary" className="w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </NeumorphicButton>

        <div className="flex flex-col gap-3 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-cyan-300 hover:text-cyan-200"
          >
            Create account
          </button>
          <button
            type="button"
            onClick={onSwitchToReset}
            className="text-slate-500 hover:text-slate-300"
          >
            Forgot password?
          </button>
        </div>
      </form>

      <div className="rounded-[24px] border border-white/15 bg-slate-950/70 p-6">
        <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">Wallet connection</p>
        <h3 className="mt-3 text-xl font-semibold text-white">Merchant wallet</h3>
        <p className="mt-2 text-sm text-slate-300">
          {connected
            ? `Connected: ${formatPublicKey(publicKey ?? '')}`
            : 'Connect the merchant wallet to record Soroban transactions.'}
        </p>
        <button
          type="button"
          onClick={connect}
          className="mt-5 inline-flex items-center justify-center rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          {connected ? 'Wallet connected' : 'Connect wallet'}
        </button>
      </div>
    </div>
  );
}
