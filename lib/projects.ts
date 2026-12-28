import data from "@/data/portfolio.json";

export type Status = "in_service" | "partial" | "research" | "not_deployed";

export type Project = {
  id: string;
  name: string;
  status: Status;
  /** Featured projects show first; the rest sit behind "See all". */
  featured: boolean;
  stack: string[];
  problem: string;
  approach: { human: string; engineer: string };
  result: string;
  /** null renders as "Not documented here yet." */
  eval: string | null;
  limits: string | null;
  /** A url that does not start with http renders as "pending". */
  links: { label: string; url: string }[];
  metrics?: {
    attackSuccess: { domain: string; before: number; after: number }[];
    benignTaskSuccess: number;
  };
};

export type ToolGroup = {
  title: string;
  icon: string;
  /** A tool with no recorded project renders as plain text, not a button. */
  tools: { name: string; projects: string[] }[];
  usedIn: string[];
  showLiveCount?: boolean;
};

export const projects = data.projects as Project[];
export const toolkit: ToolGroup[] = data.toolkit;

/** An empty `whyAI` shows a marked placeholder tile. */
export const about = data.about;
export const journey = data.journey;
export const howIWork = data.howIWork;
/** A line with empty `text` shows a marked placeholder. */
export const rightNow = data.rightNow;
/** A polaroid with an empty `photo` (a path under /public) shows an illustration instead. */
export const offTheClock = data.offTheClock;

export const isReady = (link: { url: string }) => link.url.startsWith("http");

/** In service with a working live URL. MERIDIAN joins once its placeholder is replaced. */
export const liveProjects = projects.filter(
  (p) => p.status === "in_service" && p.links.some((l) => l.label === "Live" && isReady(l)),
);

export const interests = data.interests;

/** An empty answer renders as "answer not written yet". `todo` shows only in the dev checklist. */
export const questions: {
  question: string;
  retrieve: string;
  sources: string[];
  answer: string;
  todo?: string;
}[] = data.questions;

export const STATUSES: Record<Status, { label: string; dot: string; badge: string }> = {
  in_service: {
    label: "In service",
    dot: "bg-ok",
    badge: "border-ok/40 bg-ok/10 text-ok",
  },
  partial: {
    label: "Partial service",
    dot: "bg-partial",
    badge: "border-partial/40 bg-partial/10 text-partial",
  },
  research: {
    label: "Research",
    dot: "bg-research",
    badge: "border-research/40 bg-research/10 text-research",
  },
  not_deployed: {
    label: "Not deployed",
    dot: "bg-idle",
    badge: "border-idle/60 bg-idle/15 text-muted",
  },
};
