"use client";

import { useEffect, useRef } from "react";
import { AskPanel } from "./ask-panel";
import { useStory } from "./story-provider";

export function AskDialog() {
  const { askOpen, setAskOpen } = useStory();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (askOpen) ref.current?.showModal();
    else ref.current?.close();
  }, [askOpen]);

  return (
    <dialog
      ref={ref}
      aria-label="Ask my portfolio"
      onClose={() => setAskOpen(false)}
      onClick={(event) => {
        // The panel fills the dialog, so a click on the element itself is the backdrop.
        if (event.target === event.currentTarget) setAskOpen(false);
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-2rem))] overflow-y-auto rounded-xl bg-card text-fg backdrop:bg-black/70"
    >
      <AskPanel
        action={
          <button type="button" onClick={() => setAskOpen(false)} className="btn h-8 px-3 text-xs max-lg:h-11 max-lg:text-[0.8125rem]">
            Close
          </button>
        }
      />
    </dialog>
  );
}
