"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, X } from "lucide-react";

export type ToastVariant = "success" | "error";

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_CONFIG: Record<
  ToastVariant,
  { color: string; bg: string; border: string; glow: string; icon: React.ReactNode }
> = {
  success: {
    color: "#00F2FF",
    bg: "rgba(0,242,255,0.06)",
    border: "rgba(0,242,255,0.25)",
    glow: "0 0 30px rgba(0,242,255,0.15), 0 0 60px rgba(0,242,255,0.07)",
    icon: <CheckCircle className="w-4 h-4 shrink-0" />,
  },
  error: {
    color: "#FF0000",
    bg: "rgba(255,0,0,0.07)",
    border: "rgba(255,0,0,0.30)",
    glow: "0 0 30px rgba(255,0,0,0.18), 0 0 60px rgba(255,0,0,0.08)",
    icon: <XCircle className="w-4 h-4 shrink-0" />,
  },
};

const AUTO_DISMISS_MS = 4000;

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: () => void;
}) {
  const cfg = VARIANT_CONFIG[toast.variant];
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 32, scale: 0.94 }}
      animate={{ opacity: 1, y: 0,  scale: 1    }}
      exit={{    opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl min-w-[260px] max-w-[380px] cursor-pointer select-none"
      style={{
        backgroundColor: "rgba(8,8,8,0.92)",
        backdropFilter: "blur(20px)",
        border: `1px solid ${cfg.border}`,
        boxShadow: cfg.glow,
        color: cfg.color,
      }}
      onClick={onDismiss}
    >
      <span style={{ color: cfg.color }}>{cfg.icon}</span>

      <span
        className="flex-1 text-xs font-bold uppercase tracking-wider font-mono leading-snug"
        style={{ color: "rgba(255,255,255,0.85)" }}
      >
        {toast.message}
      </span>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        className="shrink-0 ml-1 p-0.5 rounded-lg transition-all"
        style={{ color: "rgba(255,255,255,0.25)" }}
      >
        <X className="w-3 h-3" />
      </button>

      {/* Progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] rounded-b-2xl"
        style={{ backgroundColor: cfg.color }}
        initial={{ width: "100%", opacity: 0.5 }}
        animate={{ width: "0%" }}
        transition={{ duration: AUTO_DISMISS_MS / 1000, ease: "linear" }}
      />
    </motion.div>
  );
}

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto relative">
            <ToastItem toast={t} onDismiss={() => onDismiss(t.id)} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

/* ── Hook for easy use ───────────────────────────────────────────── */
export function useToast() {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const addToast = React.useCallback((message: string, variant: ToastVariant = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, variant }]);
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, dismiss };
}

export default Toast;