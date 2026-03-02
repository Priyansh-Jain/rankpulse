import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToastState } from '../../contexts/ToastContext';
import type { Toast, ToastType } from '../../contexts/ToastContext';

const iconMap: Record<ToastType, typeof CheckCircle> = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const colorMap: Record<ToastType, { icon: string; border: string; bg: string }> = {
  success: {
    icon: 'text-rank-up',
    border: 'border-rank-up/30',
    bg: 'bg-rank-up/10',
  },
  error: {
    icon: 'text-rank-down',
    border: 'border-rank-down/30',
    bg: 'bg-rank-down/10',
  },
  info: {
    icon: 'text-accent',
    border: 'border-accent/30',
    bg: 'bg-accent/10',
  },
  warning: {
    icon: 'text-amber-400',
    border: 'border-amber-400/30',
    bg: 'bg-amber-400/10',
  },
};

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const Icon = iconMap[toast.type];
  const colors = colorMap[toast.type];

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 w-80 p-4 rounded-lg border ${colors.border} ${colors.bg} bg-background-secondary backdrop-blur-sm shadow-modal animate-slide-in-right`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${colors.icon}`} />
      <p className="flex-1 text-body text-text-primary">{toast.message}</p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 p-0.5 rounded hover:bg-white/10 transition-colors text-text-muted hover:text-text-primary"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastState();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>
  );
}
