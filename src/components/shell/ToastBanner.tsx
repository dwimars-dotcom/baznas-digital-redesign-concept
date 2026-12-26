import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-banner"
      className="pointer-events-none absolute inset-x-4 top-3 z-50 flex justify-center"
    >
      <div
        className="flex max-w-full items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-gold)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <Icon className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-emerald)' }} />
        <span className="truncate">{toast.message}</span>
      </div>
    </div>
  );
}
