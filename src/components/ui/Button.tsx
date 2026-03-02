import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';
import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
}

const variantClasses = {
  primary: 'bg-accent text-white hover:bg-accent-hover focus:ring-accent shadow-elevate-1 hover:shadow-elevate-2',
  secondary: 'bg-background-tertiary text-text-primary hover:bg-border-subtle focus:ring-accent',
  outline: 'border border-border-strong text-text-primary hover:bg-background-tertiary focus:ring-accent',
  ghost: 'text-text-secondary hover:bg-background-tertiary hover:text-text-primary focus:ring-accent',
  danger: 'bg-rank-down text-white hover:bg-rank-down/80 focus:ring-rank-down hover:shadow-[0_0_16px_rgba(239,68,68,0.3)]',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2',
  lg: 'px-6 py-3 text-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  children,
  className,
  disabled,
  ariaLabel,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-offset-background-primary disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-label={ariaLabel}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
