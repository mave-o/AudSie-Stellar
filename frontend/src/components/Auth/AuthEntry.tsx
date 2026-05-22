import { useState } from 'react';
import { LoginScreen } from './Login';
import { RegisterScreen } from './Register';
import { PasswordResetScreen } from './PasswordReset';
import { GlassCard } from '../common/GlassCard';

type AuthFlow = 'login' | 'register' | 'reset';

export function AuthEntry() {
  const [authFlow, setAuthFlow] = useState<AuthFlow>('login');

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">Audsie access</p>
          <h1 className="text-4xl font-semibold">Sign in to your merchant dashboard</h1>
          <p className="max-w-2xl mx-auto text-slate-300">Securely manage Soroban payments, audit logs, and P2P transfers with the native Audsie experience.</p>
        </div>

        <GlassCard className="p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              {authFlow === 'register' ? (
                <RegisterScreen onSwitchToLogin={() => setAuthFlow('login')} />
              ) : authFlow === 'reset' ? (
                <PasswordResetScreen onBack={() => setAuthFlow('login')} />
              ) : (
                <LoginScreen
                  onSwitchToRegister={() => setAuthFlow('register')}
                  onSwitchToReset={() => setAuthFlow('reset')}
                />
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
