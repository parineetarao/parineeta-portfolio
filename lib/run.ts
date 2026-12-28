import { projects, observations, toolkit } from "./projects";
import { CALL_COMMENTS, HEADLINE, PLAN, STAGES, TASK } from "./stages";

/*
 * The scripted run. Each stage goes pending -> running (its call line types out)
 * -> revealing (its content appears) -> done. Durations below are animation pacing
 * only and are never displayed.
 */
export type Status = "pending" | "running" | "revealing" | "done";

export type RunState = {
  done: boolean[];
  current: { stage: number; phase: "running" | "revealing" } | null;
};

export type RunAction =
  | { type: "play" | "settle"; stage: number }
  | { type: "reveal" | "finish" | "settleAll" }
  | { type: "reset"; stages: number[] };

export const CHAR_MS = 20;
export const TICK_MS = 350;
export const CARD_MS = 250;
export const BADGE_MS = 150;
export const FADE_MS = 400;

export const callText = (stage: number) => {
  const name = STAGES[stage];
  const comment = CALL_COMMENTS[name];
  return `${name}()${comment ? `  # ${comment}` : ""}`;
};

export const taskTyped = TASK.length * CHAR_MS;
export const headlineTyped = HEADLINE.length * CHAR_MS;

/** Time each call line is "running": typing, plus a beat on the spinner. */
export const runningMs = (stage: number) => callText(stage).length * CHAR_MS + 350;

export const REVEAL_MS = [
  taskTyped + PLAN.length * TICK_MS + FADE_MS,
  projects.length * CARD_MS + FADE_MS,
  observations.length * 60 + 600,
  toolkit.length * 90 + FADE_MS,
  projects.length * BADGE_MS + FADE_MS,
  headlineTyped + 300 + FADE_MS,
];

export const initialRun: RunState = { done: STAGES.map(() => false), current: null };

const mark = (done: boolean[], stages: number[], value: boolean) =>
  done.map((d, i) => (stages.includes(i) ? value : d));

export function runReducer(state: RunState, action: RunAction): RunState {
  const { done, current } = state;
  switch (action.type) {
    case "play":
      if (current?.stage === action.stage) return state;
      return {
        // Anything still animating is completed rather than left half-shown.
        done: mark(current ? mark(done, [current.stage], true) : done, [action.stage], false),
        current: { stage: action.stage, phase: "running" },
      };
    case "reveal":
      return current ? { done, current: { ...current, phase: "revealing" } } : state;
    case "finish":
      return current ? { done: mark(done, [current.stage], true), current: null } : state;
    case "settle":
      return {
        done: mark(done, [action.stage], true),
        current: current?.stage === action.stage ? null : current,
      };
    case "settleAll":
      return { done: done.map(() => true), current: null };
    case "reset":
      return {
        done: mark(current ? mark(done, [current.stage], true) : done, action.stages, false),
        current: null,
      };
  }
}

export const statusOf = ({ done, current }: RunState, stage: number): Status =>
  current?.stage === stage ? current.phase : done[stage] ? "done" : "pending";
