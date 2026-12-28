"use client";

import { MotionConfig } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { CHAPTERS, chapterIndex, RESUME_URL } from "@/lib/site";

/*
 * The page is told as scenes. A scene is hidden until it scrolls into view, plays its entrance
 * once, and is then finished. Rules that keep it out of the reader's way:
 *  - scenes in view start in reading order, each waiting for the previous one's `hold`
 *  - a scene that has been scrolled past is finished at once, so nothing is ever left blank
 *  - the page never scrolls by itself
 */
export type SceneStatus = "pending" | "playing" | "done";

export type SceneHandle = {
  el: HTMLElement;
  chapter: number;
  /** Length of the entrance. */
  ms: number;
  /** How long the next scene waits if it comes into view at the same time. */
  hold: number;
  /** Fraction of the viewport height its top has to pass. */
  line: number;
  set: (status: SceneStatus) => void;
  status: SceneStatus;
  startedAt: number;
  timer?: ReturnType<typeof setTimeout>;
};

export type Toast = { id: number; text: string; ok: boolean };

type Story = {
  active: number;
  motionOn: boolean;
  toggleMotion: () => void;
  register: (scene: SceneHandle) => () => void;
  /** Scrolls to a chapter and replays its entrance. */
  playChapter: (chapter: number) => void;
  nextChapter: () => void;
  skip: () => void;
  replay: () => void;
  /** "See all" on the project list. */
  showAll: boolean;
  setShowAll: (show: boolean) => void;
  showCard: (id: string) => void;
  askOpen: boolean;
  setAskOpen: (open: boolean) => void;
  toast: Toast | null;
  showToast: (text: string, ok?: boolean) => void;
  dismissToast: () => void;
};

const StoryContext = createContext<Story | null>(null);

export function useStory() {
  const story = useContext(StoryContext);
  if (!story) throw new Error("useStory must be used inside StoryProvider");
  return story;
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

/** Height of the sticky bar a scene can be hidden behind. */
const TOP_EDGE = 60;

function createDirector() {
  const scenes = new Set<SceneHandle>();
  let ordered: SceneHandle[] = [];
  let wake: ReturnType<typeof setTimeout> | undefined;
  /** Chapter a jump is scrolling towards. */
  let flight: number | null = null;
  let flightTimer: ReturnType<typeof setTimeout> | undefined;

  const change = (scene: SceneHandle, status: SceneStatus) => {
    clearTimeout(scene.timer);
    scene.status = status;
    scene.set(status);
  };

  const start = (scene: SceneHandle) => {
    scene.startedAt = performance.now();
    change(scene, "playing");
    scene.timer = setTimeout(() => change(scene, "done"), scene.ms);
  };

  const tick = () => {
    clearTimeout(wake);
    if (!readMotion()) return;
    const now = performance.now();
    let ready = 0;
    // At the end of the page nothing can scroll any higher.
    const atEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 2;

    for (const scene of ordered) {
      if (!scene.el.offsetParent) continue; // behind "See all"
      const { top, bottom } = scene.el.getBoundingClientRect();
      const past = bottom < TOP_EDGE && (flight === null || scene.chapter < flight);
      if (scene.status !== "pending") {
        if (scene.status === "playing" && past) change(scene, "done");
        // Only what is still on screen can hold up the next scene.
        if (!past) ready = Math.max(ready, scene.startedAt + scene.hold);
        continue;
      }
      if (past) {
        change(scene, "done");
        continue;
      }
      if (flight !== null) continue;
      if (top > innerHeight * (atEnd ? 1 : scene.line)) break;
      if (ready > now) {
        wake = setTimeout(tick, ready - now);
        break;
      }
      start(scene);
      ready = now + scene.hold;
    }
  };

  const land = () => {
    clearTimeout(flightTimer);
    flight = null;
    tick();
  };

  return {
    tick,
    land,
    destination: () => flight,
    fly(chapter: number) {
      flight = chapter;
      clearTimeout(flightTimer);
      // scrollend never fires if the page is already there.
      flightTimer = setTimeout(land, 1200);
    },
    register(scene: SceneHandle) {
      scenes.add(scene);
      ordered = [...scenes].sort((a, b) =>
        a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
      if (!readMotion()) change(scene, "done");
      return () => {
        clearTimeout(scene.timer);
        scenes.delete(scene);
        ordered = ordered.filter((s) => s !== scene);
      };
    },
    finish(match: (scene: SceneHandle) => boolean = () => true) {
      for (const scene of scenes) {
        if (!match(scene)) continue;
        scene.startedAt = -Infinity;
        if (scene.status !== "done") change(scene, "done");
      }
    },
    reset(match: (scene: SceneHandle) => boolean = () => true) {
      for (const scene of scenes) {
        if (!match(scene)) continue;
        scene.startedAt = -Infinity;
        change(scene, "pending");
      }
    },
  };
}

export function StoryProvider({ children }: { children: ReactNode }) {
  const [director] = useState(createDirector);
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const motionOn = useSyncExternalStore(subscribeMotion, readMotion, () => true);
  const activeRef = useRef(0);

  useEffect(() => {
    // Tells the fallback in layout.tsx that the story is running.
    document.documentElement.dataset.ready = "";

    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const line = innerHeight * 0.4;
      const tops = CHAPTERS.map(
        ({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity,
      );
      const atEnd = max > 0 && scrollY >= max - 2;
      activeRef.current = atEnd
        ? CHAPTERS.length - 1
        : scrollY < 40
          ? 0
          : Math.max(
              0,
              tops.findLastIndex((top) => top <= line),
            );
      setActive(activeRef.current);
      director.tick();
    };
    // Scrolling by hand cancels a jump in progress.
    const takeOver = () => {
      if (director.destination() !== null) director.land();
    };
    // Tabbing into something that has not appeared yet reveals it.
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      director.finish((scene) => scene.el !== target && scene.el.contains(target));
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    addEventListener("scrollend", director.land);
    addEventListener("wheel", takeOver, { passive: true });
    addEventListener("touchmove", takeOver, { passive: true });
    addEventListener("focusin", onFocus);
    return () => {
      resize.disconnect();
      removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
      removeEventListener("scrollend", director.land);
      removeEventListener("wheel", takeOver);
      removeEventListener("touchmove", takeOver);
      removeEventListener("focusin", onFocus);
    };
  }, [director]);

  useEffect(() => {
    if (!motionOn) director.finish();
  }, [director, motionOn]);

  const scrollToChapter = useCallback(
    (chapter: number) => {
      const section = document.getElementById(CHAPTERS[chapter].id);
      if (!section) return;
      const behavior = readMotion() ? "smooth" : "instant";
      director.fly(chapter);
      section.focus({ preventScroll: true });
      if (chapter === 0) scrollTo({ top: 0, behavior });
      else section.scrollIntoView({ behavior, block: "start" });
      if (behavior === "instant") director.land();
    },
    [director],
  );

  const playChapter = useCallback(
    (chapter: number) => {
      if (readMotion()) director.reset((scene) => scene.chapter === chapter);
      scrollToChapter(chapter);
    },
    [director, scrollToChapter],
  );

  const nextChapter = useCallback(() => {
    const from = director.destination() ?? activeRef.current;
    director.finish((scene) => scene.chapter <= from);
    if (from < CHAPTERS.length - 1) scrollToChapter(from + 1);
  }, [director, scrollToChapter]);

  const showToast = useCallback(
    (text: string, ok = true) => setToast({ id: Date.now(), text, ok }),
    [],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement;
      const typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if (typing || askOpen || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === "n") nextChapter();
      else if (key === "r") open(RESUME_URL, "_blank", "noopener");
      else if (key === "c") showToast("$ coffee --refill  # exit code 0");
      else if (key === "/") {
        event.preventDefault(); // Firefox quick find
        setAskOpen(true);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [askOpen, nextChapter, showToast]);

  const story = useMemo<Story>(
    () => ({
      active,
      motionOn,
      toggleMotion,
      register: director.register,
      playChapter,
      nextChapter,
      skip: () => director.finish(),
      replay: () => {
        director.reset();
        scrollToChapter(0);
      },
      showAll,
      setShowAll: (show) => {
        // Cards behind "See all" always get their entrance, even after a skip.
        if (show && readMotion()) director.reset((scene) => !scene.el.offsetParent);
        setShowAll(show);
      },
      showCard: (id) => {
        // flushSync: the card must be laid out before it can be scrolled to.
        flushSync(() => setShowAll(true));
        director.finish((scene) => scene.chapter <= chapterIndex("work"));
        const card = document.getElementById(id);
        card?.focus({ preventScroll: true });
        card?.scrollIntoView({ behavior: readMotion() ? "smooth" : "instant", block: "start" });
      },
      askOpen,
      setAskOpen,
      toast,
      showToast,
      dismissToast: () => setToast(null),
    }),
    [
      active,
      askOpen,
      director,
      motionOn,
      nextChapter,
      playChapter,
      scrollToChapter,
      showAll,
      showToast,
      toast,
    ],
  );

  return (
    <StoryContext value={story}>
      <MotionConfig reducedMotion={motionOn ? "never" : "always"}>{children}</MotionConfig>
    </StoryContext>
  );
}
