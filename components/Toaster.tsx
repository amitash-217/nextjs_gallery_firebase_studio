"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";
import clsx from "clsx";

type ToastType = "success" | "error" | "info";
interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

// Global singleton for use outside React components
let globalToast: ((type: ToastType, message: string) => void) | null = null;
export const showToast = (type: ToastType, message: string) => globalToast?.(type, message);

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  useEffect(() => { globalToast = toast; return () => { globalToast = null; }; }, [toast]);

  const icons = { success: CheckCircle, error: XCircle, info: AlertCircle };
  const colors = {
    success: "border-l-emerald-500 bg-emerald-50 text-emerald-800",
    error: "border-l-red-500 bg-red-50 text-red-800",
    info: "border-l-purple-500 bg-purple-50 text-purple-800",
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <div
              key={t.id}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl border-l-4 shadow-lg max-w-sm animate-slide-up",
                colors[t.type]
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium flex-1">{t.message}</p>
              <button
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="opacity-60 hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
