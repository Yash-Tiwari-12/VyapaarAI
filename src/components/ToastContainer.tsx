import React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useStore } from "../context/StoreContext";

export const ToastContainer: React.FC = () => {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:top-5 md:bottom-auto right-4 z-50 flex flex-col gap-2 max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-lg border ${
            toast.type === "error"
              ? "bg-[#F6E6E2] border-[#E4BFB7] text-[#B84534]"
              : toast.type === "info"
              ? "bg-[#322D29] border-white/10 text-white"
              : "bg-[#15803D] border-[#15803D] text-white"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : toast.type === "info" ? (
            <Info className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
};
