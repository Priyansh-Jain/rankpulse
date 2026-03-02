import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { isDisposableEmail, isTrustedProvider, validateEmailAsync } from '../../lib/emailValidation';
import { Mail, Lock, UserPlus, Loader2, Check, X } from 'lucide-react';
import { GoogleIcon } from '../icons/GoogleIcon';

interface PasswordStrength {
  score: number; // 0-4
  label: string;
  color: string;
  checks: { label: string; met: boolean }[];
}

function getPasswordStrength(password: string): PasswordStrength {
  const checks = [
    { label: 'At least 10 characters', met: password.length >= 10 },
    { label: 'Contains uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Contains lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Contains a number', met: /\d/.test(password) },
  ];
  const score = checks.filter(c => c.met).length;
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'];
  return { score, label: labels[score], color: colors[score], checks };
}

export function RegisterForm() {
  const { signUp, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 10) {
      setError('Password must be at least 10 characters');
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must contain uppercase, lowercase, and a number');
      return;
    }

    setLoading(true);
    try {
      if (isDisposableEmail(email)) {
        setError('Temporary or disposable email addresses are not allowed. Please use a permanent email (Gmail, Outlook, etc.).');
        return;
      }

      if (!isTrustedProvider(email)) {
        const validation = await validateEmailAsync(email);
        if (!validation.valid) {
          setError(validation.reason);
          return;
        }
      }

      const { error: signUpError } = await signUp(email, password);
      if (signUpError) {
        setError(signUpError.message);
      } else {
        setSuccess(true);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      setGoogleLoading(true);
      const { error: googleError } = await signInWithGoogle();
      if (googleError) setError(googleError.message);
    } catch (err) {
      setError('Failed to sign in with Google');
    } finally {
      setGoogleLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-4 py-6">
        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
          <Mail className="h-6 w-6 text-accent" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary">Check your email</h3>
        <p className="text-text-secondary text-sm">
          We sent a confirmation link to <strong className="text-text-primary">{email}</strong>.
          Click the link in the email to activate your account.
        </p>
        <p className="text-text-muted text-xs">
          Didn't receive it? Check your spam folder or{' '}
          <button onClick={() => setSuccess(false)} className="text-accent hover:underline">try again</button>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-label text-text-secondary mb-1.5">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
            placeholder="you@example.com"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="block text-label text-text-secondary mb-1.5">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
            placeholder="At least 10 characters"
            required
          />
        </div>
        {password && (
          <div className="mt-2 space-y-2">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    i < passwordStrength.score ? passwordStrength.color : 'bg-border-subtle'
                  }`}
                />
              ))}
            </div>
            <div className="space-y-0.5">
              {passwordStrength.checks.map(check => (
                <div key={check.label} className="flex items-center gap-1.5 text-xs">
                  {check.met ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <X className="h-3 w-3 text-text-muted" />
                  )}
                  <span className={check.met ? 'text-green-500' : 'text-text-muted'}>{check.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-label text-text-secondary mb-1.5">
          Confirm Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-tertiary border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
            placeholder="Confirm your password"
            required
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rank-down/10 border border-rank-down/20 rounded-lg text-sm text-rank-down">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || googleLoading}
        className="w-full flex items-center justify-center gap-2 bg-accent text-white py-2.5 px-4 rounded-lg font-medium hover:bg-accent-hover focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            <UserPlus className="h-5 w-5" />
            Create Account
          </>
        )}
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-subtle"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-background-secondary text-text-muted">or continue with</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading || googleLoading}
        className="w-full flex items-center justify-center gap-3 bg-white text-gray-700 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-50 focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {googleLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            <GoogleIcon className="h-5 w-5" />
            Continue with Google
          </>
        )}
      </button>

      <p className="text-center text-muted text-text-secondary">
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-accent font-medium hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
