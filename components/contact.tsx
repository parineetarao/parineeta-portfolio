"use client";

import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/lib/site";
import { Beat, ChapterSection, Scene, Type, typeMs } from "./scene";
import { useStory } from "./story-provider";

const CAPTION = "so, what now?";
const PLAN = "Plan: coffee, then conversation, then something good built together.";
const CAPTION_CHAR_MS = 26;
const PLAN_CHAR_MS = 26;
const planAt = typeMs(CAPTION, CAPTION_CHAR_MS) + 200;
const afterPlan = planAt + typeMs(PLAN, PLAN_CHAR_MS) + 150;

export function Contact() {
  const { showToast } = useStory();

  // The mailto link still opens; the copy helps anyone without a mail app set up.
  const copyEmail = () => {
    navigator.clipboard?.writeText(EMAIL).then(
      () => showToast(`Copied ${EMAIL}`),
      () => showToast(`Email me at ${EMAIL}`, false),
    );
  };

  const links = [
    { label: "Email", href: `mailto:${EMAIL}`, primary: true, onClick: copyEmail },
    { label: "LinkedIn", href: LINKEDIN_URL, external: true },
    { label: "GitHub", href: GITHUB_URL, external: true },
    { label: "Resume", href: RESUME_URL, external: true },
  ];

  return (
    <>
      <ChapterSection id="contact" labelledBy="contact-title">
        <Scene chapter="contact" ms={afterPlan + 1900}>
          <p className="font-mono text-[0.8125rem] leading-6 text-accent">
            <Type text={CAPTION} charMs={CAPTION_CHAR_MS} cursor />
          </p>
          <h2
            id="contact-title"
            className="mt-1 max-w-[52rem] text-4xl leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl"
          >
            <Type text={PLAN} at={planAt} charMs={PLAN_CHAR_MS} cursor />
          </h2>
          <Beat at={afterPlan} enter="fade">
            <p className="mt-3 font-mono text-xs leading-5 text-muted">
              (drafted with Claude, edited by me)
            </p>
          </Beat>
          <div className="mt-7 flex flex-wrap gap-2.5">
            {links.map(({ label, href, primary, external, onClick }, i) => (
              <Beat key={label} enter="pulse" at={afterPlan + 200 + i * 110}>
                <a
                  href={href}
                  onClick={onClick}
                  {...(external && { target: "_blank", rel: "noopener" })}
                  className={`btn ${primary ? "btn-solid" : ""}`}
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
