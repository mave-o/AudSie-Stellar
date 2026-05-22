import { FormEvent, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { GlassCard } from '../common/GlassCard';
import { NeumorphicButton } from '../common/NeumorphicButton';

type PasswordResetProps = {
  onBack: () => void;
};

export function PasswordResetScreen({ onBack }: PasswordResetProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await apiRequest<{ success: boolean; resetToken?: string }>('/api/auth/request-password-reset', {
        method: 'POST',
        body: { email: email.trim() },
      });

      setMessage(
        response.resetToken
          ? 'Password reset requested. Use the returned reset token for verification in a backend-enabled flow.'
          : 'Password reset requested. Check your email for the next step.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="p-8 max-w-md mx-auto">
      <div className="space-y-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Reset password</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Forgot your password?</h2>
          <p className="mt-2 text-sm text-slate-300">Enter the email address associated with your Audsie account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {error && <p className="text-sm text-rose-300">{error}</p>}
          {message && <p className="text-sm text-emerald-300">{message}</p>}

          <NeumorphicButton type="submit" variant="primary" className="w-full">
            {loading ? 'Sending reset link…' : 'Send reset link'}
          </NeumorphicButton>

          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-300 hover:text-cyan-100"
          >
            Back to sign in
          </button>
        </form>
      </div>
    </GlassCard>
  );
}
