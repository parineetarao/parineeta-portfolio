export type Chapter = { id: string; label: string };

/** The page in order. Drives the progress menu, the "Next chapter" control and the n key. */
export const CHAPTERS: Chapter[] = [
  { id: "intro", label: "Intro" },
  { id: "about", label: "About me" },
  { id: "work", label: "Selected work" },
  { id: "journey", label: "Journey" },
  { id: "how", label: "How I work" },
  { id: "now", label: "Right now" },
  { id: "off", label: "Off the clock" },
  { id: "contact", label: "Contact" },
];

export const chapterIndex = (id: string) => CHAPTERS.findIndex((c) => c.id === id);

export const RESUME_URL = "/resume.pdf";
export const EMAIL = "parineetarao201@gmail.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/parineeta-rao-14097a355";
export const GITHUB_URL = "https://github.com/parineetarao";
