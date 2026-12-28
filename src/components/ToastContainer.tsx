import { CheckCircle2, Info, X } from 'lucide-react';
import { useCinema } from '../context/CinemaContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useCinema();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-[360px] w-[calc(100vw-2.5rem)] no-print"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-white border border-[#D8E0EF] rounded-xl shadow-lg px-4 py-3 flex items-start gap-3"
        >
          {toast.variant === 'info' ? (
            <Info className="w-4 h-4 text-[#2451C6] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#0F1A38]">{toast.title}</p>
            {toast.description && (
              <p className="text-[11.5px] text-[#5A657D] mt-0.5 leading-snug">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#8B95A8] hover:text-[#0F1A38] p-0.5 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
