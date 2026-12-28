"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useStory } from "./story-provider";

export function Toaster() {
  const { toast, dismissToast, motionOn } = useStory();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismissToast, toast.ok ? 4000 : 10000);
    return () => clearTimeout(timer);
  }, [dismissToast, toast]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-end sm:left-auto"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionOn ? 0.2 : 0 }}
            className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-lg border border-line-strong bg-card py-2 pr-2 pl-4 text-sm shadow-xl shadow-black/60"
          >
            <span
              aria-hidden
              className={`size-2 shrink-0 rounded-full ${toast.ok ? "bg-ok" : "bg-partial"}`}
            />
            <span
              className={`min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] ${toast.text.startsWith("$") ? "font-mono text-[0.8125rem]" : ""}`}
            >
              {toast.text}
            </span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={dismissToast}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded text-muted hover:text-fg"
            >
              <span aria-hidden>×</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
