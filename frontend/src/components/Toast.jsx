import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

const ICONS = {
  success: { icon: CheckCircle2, cls: 'text-emerald-500' },
  warning: { icon: AlertTriangle, cls: 'text-amber-500' },
  error:   { icon: XCircle,      cls: 'text-red-500' },
  info:    { icon: Info,         cls: 'text-blue-500' },
};

const BAR_CLS = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error:   'bg-red-500',
  info:    'bg-blue-500',
};

function Toast({ id, type = 'info', message, duration = 4000 }) {
  const removeToast = useStore(s => s.removeToast);
  const { icon: Icon, cls } = ICONS[type] || ICONS.info;

  return (
    <div className={cn(
      'relative flex items-start gap-3 w-80 bg-white dark:bg-zinc-900',
      'border border-slate-200 dark:border-zinc-700 rounded-md shadow-lg',
      'px-4 py-3 overflow-hidden animate-slide-in'
    )}>
      {/* Progress bar */}
      <div
        className={cn('absolute bottom-0 left-0 h-0.5', BAR_CLS[type])}
        style={{ animation: `toast-shrink ${duration}ms linear forwards` }}
      />

      <Icon className={cn('w-4 h-4 flex-shrink-0 mt-0.5', cls)} />

      <p className="flex-1 text-xs font-medium text-slate-700 dark:text-zinc-300 leading-snug">
        {message}
      </p>

      <button
        onClick={() => removeToast(id)}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useStore(s => s.toasts);

  return (
    <>
      {/* Inject animation keyframes once */}
      <style>{`
        @keyframes toast-shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(1rem); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .animate-slide-in { animation: slide-in 0.2s ease-out; }
      `}</style>

      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 items-end">
        {toasts.map(t => (
          <Toast key={t.id} {...t} />
        ))}
      </div>
    </>
  );
}

export default ToastContainer;
