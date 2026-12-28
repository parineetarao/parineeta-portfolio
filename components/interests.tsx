"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { interests } from "@/lib/projects";
import { useSceneStatus } from "./scene";
import { useStory } from "./story-provider";

/** "I like" stays put while the word rolls. With motion off or no JS, a plain list shows instead. */
export function Interests() {
  const { motionOn } = useStory();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Starts on the first word once the hero has finished building itself.
  const paused = useSceneStatus() !== "done" || hovered || focused;

  useEffect(() => {
    if (!motionOn || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % interests.length), 2500);
    return () => clearInterval(timer);
  }, [motionOn, paused]);

  const list = interests.join(", ");

  return (
    <div className="mt-2 text-base leading-6">
      <p className="static-only text-muted">
        I like <span className="text-fg">{list}</span>
      </p>
      <div
        role="img"
        aria-label={`I like ${list}`}
        tabIndex={0}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="motion-only w-fit rounded-sm"
      >
        <span className="flex gap-[0.3em]">
          <span className="text-muted">I like</span>
          <span className="relative grid h-6 overflow-hidden font-medium text-accent">
            <AnimatePresence initial={false}>
              <motion.span
                key={index}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="col-start-1 row-start-1 whitespace-nowrap"
              >
                {interests[index]}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
      </div>
    </div>
  );
}
