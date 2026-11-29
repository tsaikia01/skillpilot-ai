import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const accent =
          toast.type === 'success'
            ? 'border-emerald-500/40 bg-emerald-950/85 text-emerald-200'
            : toast.type === 'error'
              ? 'border-rose-500/40 bg-rose-950/85 text-rose-200'
              : 'border-sky-500/40 bg-sky-950/85 text-sky-200';

        return (
          <div
            key={toast.id}
            className={`animate-slide-up flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-xl ${accent}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              {toast.message && <p className="mt-0.5 text-xs text-slate-300">{toast.message}</p>}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
