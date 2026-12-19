import { AlertCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";

export interface ErrorNotification {
  id: number;
  message: string;
}

interface ErrorToastProps {
  error: ErrorNotification | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function ErrorToast({
  error,
  onDismiss,
  durationMs = 4000,
}: ErrorToastProps) {
  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [error, onDismiss, durationMs]);

  return (
    <div className="pointer-events-none fixed top-4 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2">
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key={error.id}
            role="alert"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto relative overflow-hidden rounded-xl border border-[var(--status-error)]/45 bg-[var(--bg-panel)] px-4 py-3 shadow-lg"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-error)]"
                strokeWidth={1.85}
              />
              <p className="flex-1 text-xs leading-relaxed text-[var(--text-primary)]">
                {error.message}
              </p>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss error"
                className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: durationMs / 1000, ease: "linear" }}
              style={{ transformOrigin: "left" }}
              className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--status-error)]/70"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
