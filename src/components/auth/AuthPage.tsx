import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { BarChart3, TrendingUp, Zap, Globe } from 'lucide-react';

interface AuthPageProps {
  mode: 'login' | 'register';
}

function AuthShell({ children, mode }: { children: React.ReactNode; mode: 'login' | 'register' }) {
  return (
    <div className="min-h-screen bg-background-primary flex">
      <div className="hidden lg:flex lg:w-1/2 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 btn-gradient rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <span className="text-h2 text-text-primary">RankPulse</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <h1 className="text-4xl font-bold text-text-primary leading-tight">
            Track Your Search Rankings
            <br />
            <span className="text-gradient">Across the Globe</span>
          </h1>
          <p className="text-lg text-text-secondary max-w-md">
            Monitor keyword positions from 15 datacenters worldwide. Get instant rank checks,
            historical trends, and indexation tracking all in one place.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-4 text-text-secondary">
              <div className="w-10 h-10 bg-background-tertiary border border-border-subtle rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-rank-up" />
              </div>
              <span>Track rankings with historical charts</span>
            </div>
            <div className="flex items-center gap-4 text-text-secondary">
              <div className="w-10 h-10 bg-background-tertiary border border-border-subtle rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-400" />
              </div>
              <span>Instant checks from 15 global datacenters</span>
            </div>
            <div className="flex items-center gap-4 text-text-secondary">
              <div className="w-10 h-10 bg-background-tertiary border border-border-subtle rounded-lg flex items-center justify-center">
                <Globe className="w-5 h-5 text-accent" />
              </div>
              <span>URL indexation monitoring</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-muted text-text-muted">
          Start with 10 free keywords. Upgrade anytime.
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-background-secondary border border-border-subtle rounded-xl p-8">
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-10 h-10 btn-gradient rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className="text-h2 text-text-primary">RankPulse</span>
            </div>

            <h2 className="text-h1 text-text-primary mb-2">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-text-secondary mb-6">
              {mode === 'login'
                ? 'Sign in to continue to your dashboard'
                : 'Start tracking your search rankings today'}
            </p>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthPage({ mode }: AuthPageProps) {
  return (
    <AuthShell mode={mode}>
      {mode === 'login' ? <LoginForm /> : <RegisterForm />}
    </AuthShell>
  );
}
