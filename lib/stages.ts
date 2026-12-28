import { projects } from "./projects";

export const STAGES = [
  "task_and_plan",
  "read_projects",
  "observations",
  "stack",
  "verify_claims",
  "decision",
] as const;

export const stageLabel = (stage: (typeof STAGES)[number]) =>
  stage === "stack" ? "stack()" : stage;

export const LAST_STAGE = STAGES.length - 1;

/** Shell-style comment shown after each stage's tool call. */
export const CALL_COMMENTS: Partial<Record<(typeof STAGES)[number], string>> = {
  read_projects: `${projects.length} files, 0 secrets leaked`,
  verify_claims: "trust, but verify",
};

export const TASK = "Evaluate Parineeta Rao for an AI engineering internship.";

export const PLAN = [
  "Read the projects",
  "Check the results",
  "Look for failures and limits",
  "Verify the claims",
  "Decide",
] as const;

export const HEADLINE = "Decision: worth a 20-minute conversation.";

export const RESUME_URL = "/resume.pdf";
export const EMAIL = "parineetarao201@gmail.com";
export const LINKEDIN_URL = "https://www.linkedin.com/in/parineeta-rao-14097a355";
export const GITHUB_URL = "https://github.com/parineetarao";

export const stageNumber = (index: number) => String(index + 1).padStart(2, "0");
