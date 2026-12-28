"use client";

import { MotionConfig, useMotionValue, type MotionValue } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import type { ProjectFilter } from "@/lib/projects";
import { initialRun, REVEAL_MS, runningMs, runReducer, statusOf, type Status } from "@/lib/run";
import { LAST_STAGE, RESUME_URL, STAGES } from "@/lib/stages";

export type Toast = { id: number; text: string; ok: boolean };

type Run = {
  /** Continuous scroll position in the run, 0 to LAST_STAGE. */
  progress: MotionValue<number>;
  /** Stage under the reading line. */
  active: number;
  status: (stage: number) => Status;
  motionOn: boolean;
  toggleMotion: () => void;
  jumpTo: (stage: number) => void;
  stepForward: () => void;
  /** Scrolls to a stage and plays it again. */
  replay: (stage: number) => void;
  /** Hands-free run from the top, scrolling along until the visitor scrolls. */
  runAgent: () => void;
  skip: () => void;
  askOpen: boolean;
  setAskOpen: (open: boolean) => void;
  filter: ProjectFilter | null;
  setFilter: (filter: ProjectFilter | null) => void;
  /** Filters the project list and scrolls to it. */
  showProjects: (filter: ProjectFilter) => void;
  /** Clears the filter and scrolls to one project card. */
  showCard: (id: string) => void;
  toast: Toast | null;
  showToast: (text: string, ok?: boolean) => void;
  dismissToast: () => void;
};

const RunContext = createContext<Run | null>(null);

export function useRun() {
  const run = useContext(RunContext);
  if (!run) throw new Error("useRun must be used inside RunProvider");
  return run;
}

/* The motion preference lives on <html data-motion>, set before first paint. */
const readMotion = () => document.documentElement.dataset.motion !== "off";

function subscribeMotion(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-motion"] });
  return () => observer.disconnect();
}

function toggleMotion() {
  const next = readMotion() ? "off" : "on";
  document.documentElement.dataset.motion = next;
  try {
    localStorage.setItem("motion", next);
  } catch {
    // Storage blocked: the choice still applies to this visit.
  }
}

const START_DELAY = 1200;
/** Reading pause between stages while following along. */
const FOLLOW_DWELL = 1600;
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];

const callLine = (stage: number) => document.querySelector<HTMLElement>(`[data-call="${stage}"]`)!;

export function RunProvider({ children }: { children: ReactNode }) {
  const progress = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [run, dispatch] = useReducer(runReducer, initialRun);
  const [started, setStarted] = useState(false);
  const [follow, setFollow] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [filter, setFilter] = useState<ProjectFilter | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const motionOn = useSyncExternalStore(subscribeMotion, readMotion, () => true);

  // Destination of a scroll still in flight. Stages it passes over must not start playing.
  const target = useRef<number | null>(null);
  const targetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef({ run, started, motionOn });
  latest.current = { run, started, motionOn };

  /**
   * Starts the next pending stage once its call line is on screen, one at a time.
   * Anything the visitor has already scrolled past is completed at once, never left blank.
   */
  const advance = useCallback(() => {
    const { run, started, motionOn } = latest.current;
    if (!motionOn) return;
    const flight = target.current;

    for (let i = 0; i <= LAST_STAGE; i++) {
      if (run.done[i]) continue;
      const { top, bottom } = callLine(i).getBoundingClientRect();
      if (bottom < 48 && (flight === null || i < flight)) {
        dispatch({ type: "settle", stage: i });
        continue;
      }
      if (run.current) return;
      const inView = top < innerHeight * 0.9 && bottom >= 48;
      if (inView && (flight === null || flight === i) && (i > 0 || started)) {
        dispatch({ type: "play", stage: i });
        return;
      }
    }
  }, []);

  const measure = useCallback(() => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const atEnd = maxScroll > 0 && scrollY >= maxScroll - 2;
    // Reading line: starts at the page top, settles 35% down the viewport.
    const line = Math.min(scrollY, innerHeight * 0.35);
    const tops = STAGES.map((id) => document.getElementById(id)!.getBoundingClientRect().top);

    let stage = tops.findLastIndex((top) => top <= line);
    stage = atEnd ? LAST_STAGE : Math.max(stage, 0);

    const fraction =
      stage === LAST_STAGE ? 0 : (line - tops[stage]) / (tops[stage + 1] - tops[stage]);
    progress.set(stage + Math.min(Math.max(fraction, 0), 1));
    setActive(stage);
    advance();
  }, [advance, progress]);

  const land = useCallback(() => {
    clearTimeout(targetTimer.current);
    target.current = null;
    measure();
  }, [measure]);

  useEffect(() => {
    // The visitor took over: stop following and drop any jump in progress.
    const takeOver = () => {
      setFollow(false);
      if (target.current !== null) land();
    };
    const onKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.includes(event.key)) takeOver();
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    addEventListener("scrollend", land);
    addEventListener("wheel", takeOver, { passive: true });
    addEventListener("touchmove", takeOver, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      resize.disconnect();
      removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
      removeEventListener("scrollend", land);
      removeEventListener("wheel", takeOver);
      removeEventListener("touchmove", takeOver);
      removeEventListener("keydown", onKey);
    };
  }, [land, measure]);

  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), START_DELAY);
    return () => clearTimeout(timer);
  }, []);

  // Phase timers for the stage that is playing.
  const { current } = run;
  useEffect(() => {
    if (!current) return;
    const running = current.phase === "running";
    const timer = setTimeout(
      () => dispatch({ type: running ? "reveal" : "finish" }),
      running ? runningMs(current.stage) : REVEAL_MS[current.stage],
    );
    return () => clearTimeout(timer);
  }, [current]);

  useEffect(advance, [advance, run, started]);

  useEffect(() => {
    if (motionOn) return;
    dispatch({ type: "settleAll" });
    setFollow(false);
  }, [motionOn]);

  // Tabbing into content that has not appeared yet reveals it.
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const el = event.target as HTMLElement;
      const scope = el.closest<HTMLElement>("[data-status]");
      if (!scope || el === scope || !el.closest("[data-item]")) return;
      if (scope.dataset.status !== "done") {
        dispatch({ type: "settle", stage: Number(scope.dataset.stage) });
      }
    };
    addEventListener("focusin", onFocus);
    return () => removeEventListener("focusin", onFocus);
  }, []);

  const fly = useCallback(
    (stage: number, el: HTMLElement) => {
      const behavior = readMotion() ? "smooth" : "instant";
      target.current = stage;
      clearTimeout(targetTimer.current);
      // scrollend never fires if the page is already there.
      targetTimer.current = setTimeout(land, 1500);
      if (stage === 0) scrollTo({ top: 0, behavior });
      else el.scrollIntoView({ behavior, block: "start" });
      if (behavior === "instant") land();
    },
    [land],
  );

  const jumpTo = useCallback(
    (stage: number) => {
      const section = document.getElementById(STAGES[stage])!;
      setFollow(false);
      section.focus({ preventScroll: true });
      fly(stage, section);
    },
    [fly],
  );

  const stepForward = useCallback(() => {
    const from = target.current ?? active;
    dispatch({ type: "settle", stage: from });
    if (from < LAST_STAGE) jumpTo(from + 1);
  }, [active, jumpTo]);

  const replay = (stage: number) => {
    if (motionOn) dispatch({ type: "reset", stages: [stage] });
    setStarted(true);
    jumpTo(stage);
  };

  const runAgent = () => {
    dispatch({ type: "reset", stages: STAGES.map((_, i) => i) });
    setFilter(null);
    setStarted(true);
    jumpTo(0);
    setFollow(true);
  };

  const skip = () => {
    setFollow(false);
    setStarted(true);
    dispatch({ type: "settleAll" });
  };

  useEffect(() => {
    if (!follow || run.current) return;
    const next = run.done.indexOf(false);
    if (next === -1) {
      setFollow(false);
      return;
    }
    if (next === 0) return;
    const timer = setTimeout(() => {
      const section = document.getElementById(STAGES[next])!;
      const call = callLine(next);
      const offset = call.getBoundingClientRect().top - section.getBoundingClientRect().top;
      // Stage 05 opens with the internships; keep them in frame when the call line still fits.
      fly(next, offset < innerHeight * 0.7 ? section : call);
    }, FOLLOW_DWELL);
    return () => clearTimeout(timer);
  }, [fly, follow, run]);

  // flushSync: the list must have its new height before the scroll is measured.
  const showProjects = (next: ProjectFilter) => {
    flushSync(() => setFilter(next));
    jumpTo(1);
  };

  const showCard = (id: string) => {
    flushSync(() => {
      setFilter(null);
      setFollow(false);
      dispatch({ type: "settle", stage: 1 });
    });
    const card = document.getElementById(id);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ behavior: readMotion() ? "smooth" : "instant", block: "start" });
  };

  const showToast = useCallback(
    (text: string, ok = true) => setToast({ id: Date.now(), text, ok }),
    [],
  );
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement;
      const typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if (typing || askOpen || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "n") stepForward();
      else if (key === "r") open(RESUME_URL, "_blank", "noopener");
      else if (key === "c") showToast("$ coffee --refill  # exit code 0");
      else if (key === "/") {
        event.preventDefault(); // Firefox quick find
        setAskOpen(true);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [askOpen, showToast, stepForward]);

  return (
    <RunContext
      value={{
        progress,
        active,
        status: (stage) => statusOf(run, stage),
        motionOn,
        toggleMotion,
        jumpTo,
        stepForward,
        replay,
        runAgent,
        skip,
        askOpen,
        setAskOpen,
        filter,
        setFilter,
        showProjects,
        showCard,
        toast,
        showToast,
        dismissToast,
      }}
    >
      <MotionConfig reducedMotion={motionOn ? "never" : "always"}>{children}</MotionConfig>
    </RunContext>
  );
}
