export type Chapter = { id: string; label: string };

/** The page in order. Drives the progress menu, the "Next chapter" control and the n key. */
export const CHAPTERS: Chapter[] = [
  { id: "intro", label: "Task" },
  { id: "work", label: "Projects" },
  { id: "timeline", label: "Timeline" },
  { id: "plan", label: "Plan and stack" },
  { id: "update", label: "Latest update" },
  { id: "off", label: "Off the clock" },
  { id: "contact", label: "Verdict" },
];

export const chapterIndex = (id: string) => CHAPTERS.findIndex((c) => c.id === id);

export const RESUME_URL = "/resume.pdf";
export const EMAIL = "parineetarao201@gmail.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/parineeta-rao-14097a355";
export const GITHUB_URL = "https://github.com/parineetarao";
