import data from "@/data/projects.json";

export type Status = "in_service" | "partial" | "research" | "not_deployed";

export type Project = {
  id: string;
  name: string;
  status: Status;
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

export type Observation = { value: string; label: string; source: string };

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
export const experience = data.experience;
export const achievements = data.achievements;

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

export type ProjectFilter = { status: Status } | { label: string; ids: string[] };

export const matchesFilter = (project: Project, filter: ProjectFilter | null) =>
  !filter ||
  ("status" in filter ? project.status === filter.status : filter.ids.includes(project.id));

export const observations: Observation[] = data.observations;

/** In filter-bar order. */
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
