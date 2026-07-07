import { createContext, useCallback, useContext, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/utils';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback(({ title, description, variant = 'default' }) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    default: Info,
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => {
          const Icon = icons[t.variant] || icons.default;
          return (
            <div
              key={t.id}
              className={cn(
                'flex items-start gap-3 rounded-lg border bg-[var(--color-card)] p-4 shadow-lg animate-in',
                t.variant === 'error' && 'border-red-200',
                t.variant === 'success' && 'border-emerald-200'
              )}
            >
              <Icon className="h-5 w-5 shrink-0 text-blue-600" />
              <div className="flex-1">
                {t.title && <p className="font-medium text-sm">{t.title}</p>}
                {t.description && <p className="text-sm text-[var(--color-muted)]">{t.description}</p>}
              </div>
              <button type="button" onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}>
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
