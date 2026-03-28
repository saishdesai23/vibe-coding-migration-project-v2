import { createContext, useContext, useState, useCallback } from 'react';

import type { ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface ToastInput {
  type: ToastType;
  message: string;
}

interface ToastMessage extends ToastInput {
  id: number;
}

interface ToastContextValue {
  addToast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}

let nextId = 0;

const COLORS: Record<ToastType, string> = {
  success: 'var(--color-success)',
  error: 'var(--color-error)',
  info: 'var(--color-info)',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((input: ToastInput) => {
    const id = nextId++;
    setToasts((prev) => [...prev, { id, ...input }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  );
}

interface ToastContainerProps {
  toasts: ToastMessage[];
}

function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 'var(--spacing-4)',
        right: 'var(--spacing-4)',
        zIndex: 600,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-2)',
      }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          style={{
            padding: 'var(--spacing-3) var(--spacing-4)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface)',
            border: `var(--border-width-thin) solid ${COLORS[toast.type]}`,
            boxShadow: 'var(--shadow-md)',
            color: COLORS[toast.type],
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            minWidth: '250px',
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
