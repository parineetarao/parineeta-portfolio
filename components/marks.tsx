import type { ReactNode } from "react";
import { Beat } from "./scene";

/** A hand-drawn lilac line under a word. Draws itself `at` ms into the scene. */
export function Underlined({ at, children }: { at: number; children: ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <Beat as="span" enter="draw" at={at} aria-hidden className="absolute inset-x-0 -bottom-[0.2em]">
        <svg
          viewBox="0 0 120 10"
          preserveAspectRatio="none"
          className="block h-[0.2em] w-full overflow-visible stroke-lilac"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M2 6.5C24 3 52 2.4 78 3.6S112 6 118 3.4" vectorEffect="non-scaling-stroke" />
        </svg>
      </Beat>
    </span>
  );
}

/** Content Parineeta still has to write. Also listed in the dev checklist. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <span className="rounded border border-dashed border-faint px-1.5 py-0.5 font-mono text-xs leading-5 text-muted">
      placeholder: {children}
    </span>
  );
}
