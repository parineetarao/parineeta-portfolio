"use client";

import { liveProjects, projects, timeline } from "@/lib/projects";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/lib/site";
import { Beat, ChapterSection, Scene, Type, typeMs } from "./scene";
import { useStory } from "./story-provider";

const CAPTION = "agent finished. returned:";
const VERDICT = "Worth an interview.";
const CAPTION_MS = 26;
const VERDICT_MS = 55;
const verdictAt = typeMs(CAPTION, CAPTION_MS) + 250;
const reasonsAt = verdictAt + typeMs(VERDICT, VERDICT_MS) + 300;

const internships = timeline.filter((t) => t.kind === "Internship").length;
const probe = projects.find((p) => p.id === "agentprobe");

/* The case for a call back. Every figure comes from portfolio.json. */
const REASONS = [
  {
    key: "ships",
    text: `${liveProjects.length} projects are live. Open any of them right now.`,
  },
  ...(probe ? [{ key: "evaluates", text: `${probe.name}: ${probe.result} ${probe.eval ?? ""}` }] : []),
  {
    key: "experience",
    text: `${internships} AI internships: one testing models, one building an AI-powered quotation system.`,
  },
  {
    key: "honest",
    text: "Lists known limits on the project cards, and reports null results as null results.",
  },
  {
    key: "caveat",
    text: "Parineeta wrote this agent, so the judge is biased. Please verify with a conversation.",
  },
];
const buttonsAt = reasonsAt + REASONS.length * 320 + 250;

export function Verdict() {
  const { showToast } = useStory();

  // The mailto link still opens; the copy helps anyone without a mail app set up.
  const copyEmail = () => {
    navigator.clipboard?.writeText(EMAIL).then(
      () => showToast(`Copied ${EMAIL}`),
      () => showToast(`Email me at ${EMAIL}`, false),
    );
  };

  const links = [
    { label: "Email Parineeta", href: `mailto:${EMAIL}`, primary: true, onClick: copyEmail },
    { label: "LinkedIn", href: LINKEDIN_URL, external: true },
    { label: "GitHub", href: GITHUB_URL, external: true },
    { label: "Resume", href: RESUME_URL, external: true },
  ];

  return (
    <>
      <ChapterSection id="contact" labelledBy="contact-title">
        <Scene chapter="contact" ms={buttonsAt + 1700}>
          <p className="font-mono text-[0.8125rem] leading-6 text-accent">
            <Beat as="span" enter="fade" aria-hidden className="mr-2.5 text-ok">
              ✓
            </Beat>
            <Type text={CAPTION} charMs={CAPTION_MS} cursor />
          </p>
          <h2
            id="contact-title"
            className="mt-2 text-[clamp(2.5rem,5vw,4.75rem)] leading-[1.04] font-bold tracking-[-0.04em]"
          >
            <Type text={VERDICT} at={verdictAt} charMs={VERDICT_MS} cursor />
          </h2>
          <dl className="mt-7 max-w-[52rem] font-mono text-[0.8125rem] leading-6">
            {REASONS.map(({ key, text }, i) => (
              <Beat
                key={key}
                at={reasonsAt + i * 320}
                className="gap-x-6 border-t border-line py-2.5 sm:grid sm:grid-cols-[6.5rem_minmax(0,1fr)]"
              >
                <dt className={key === "caveat" ? "text-partial" : "text-accent"}>{key}</dt>
                <dd className="text-pretty">{text}</dd>
              </Beat>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-2.5">
            {links.map(({ label, href, primary, external, onClick }, i) => (
              <Beat key={label} enter="pulse" at={buttonsAt + i * 110}>
                <a
                  href={href}
                  onClick={onClick}
                  {...(external && { target: "_blank", rel: "noopener" })}
                  className={`btn ${primary ? "btn-accent" : ""}`}
                >
                  {label} {external && <span aria-hidden>↗</span>}
                </a>
              </Beat>
            ))}
          </div>
        </Scene>
      </ChapterSection>
      <footer className="border-t border-line pt-6 pb-10 font-mono text-xs leading-5 text-muted">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1.5">
          <p>Parineeta Rao · K.J. Somaiya Institute of Technology, Mumbai</p>
          <p>{"// TODO: sleep"}</p>
        </div>
        <p className="mt-1.5">
          No LLMs were harmed in the making of this page (several were red-teamed).
        </p>
      </footer>
    </>
  );
}
