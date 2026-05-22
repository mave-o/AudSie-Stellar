import { FormEvent, useState } from 'react';
import { NeumorphicButton } from '../common/NeumorphicButton';
import { GlassCard } from '../common/GlassCard';
import { useAuth } from '../../context/AuthContext';

type RegisterProps = {
  onSwitchToLogin: () => void;
};

export function RegisterScreen({ onSwitchToLogin }: RegisterProps) {
  const { register, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    try {
      await register(email.trim(), password, name.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <GlassCard className="p-8 max-w-md mx-auto">
      <div className="space-y-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Create account</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Start with Audsie</h2>
          <p className="mt-2 text-sm text-slate-300">Create your merchant account to unlock secure P2P transfers and audit trails.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Full name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
              placeholder="Juan Dela Cruz"
              required
            />
          </label>

          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Email address</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              className="w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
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
              className="w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
              placeholder="Create a strong password"
              required
              minLength={8}
            />
          </label>

          {error && <p className="text-sm text-rose-300">{error}</p>}

          <NeumorphicButton type="submit" variant="primary" className="w-full">
            {loading ? 'Creating account…' : 'Create account'}
          </NeumorphicButton>

          <p className="text-center text-sm text-slate-400">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Sign in
            </button>
          </p>
        </form>
      </div>
    </GlassCard>
  );
}
