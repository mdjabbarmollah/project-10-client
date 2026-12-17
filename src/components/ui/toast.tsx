"use client";

import { Check, X } from "lucide-react";
import { createContext, ReactNode, useCallback, useContext, useState } from "react";

type Toast = { id: string; message: string };
const ToastContext = createContext<{ notify: (message: string) => void }>({ notify: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const notify = useCallback((message: string) => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, message }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed bottom-6 left-1/2 z-[200] flex -translate-x-1/2 flex-col items-center gap-2">
        {items.map((t) => (
          <div key={t.id} className="animate-pop flex items-center gap-3 rounded-xl bg-[#242120] px-5 py-3 text-sm text-white shadow-pop">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4F9A63]"><Check size={12} /></span>
            {t.message}
            <button onClick={() => setItems((p) => p.filter((x) => x.id !== t.id))} className="ml-2 text-white/50 hover:text-white"><X size={14} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
