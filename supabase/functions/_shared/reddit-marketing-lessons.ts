/** Lesson pools for Wed (apply advice) and Fri (real vs fake). Rotate; avoid recent reuse. */

export interface RedditMarketingLesson {
  slug: string;
  label: string;
  seed: string;
}

export const APPLY_ADVICE_LESSONS: readonly RedditMarketingLesson[] = [
  {
    slug: "tailor-top-third",
    label: "Tailor the top third of the resume",
    seed: "Someone sent the same resume 80 times. Callbacks started only after they rewrote the summary and first three bullets for each role.",
  },
  {
    slug: "apps-per-week",
    label: "A realistic applications-per-week plan",
    seed: "A new grad burned out at 40 spray applications a week. Cutting to 12 tailored ones got more replies.",
  },
  {
    slug: "ats-myths",
    label: "ATS myths vs what actually matters",
    seed: "Someone spent a week chasing an 'ATS score' tool. A recruiter friend said they never saw that score.",
  },
  {
    slug: "entry-level-experience",
    label: "Entry-level wants experience — how to answer",
    seed: "A posting said entry-level then asked for 2 years. They almost skipped it, then reframed projects as proof.",
  },
  {
    slug: "interview-ghosting",
    label: "What to do after interview ghosting",
    seed: "Five rounds, then silence. The useful move was one polite follow-up plus keeping the pipeline warm, not refreshing email for a week.",
  },
  {
    slug: "referral-vs-cold",
    label: "Referral vs cold apply",
    seed: "Two similar roles: cold apply vanished, a weak referral got a screen. The lesson was asking for a warm intro earlier.",
  },
  {
    slug: "skill-of-week",
    label: "Put the skill employers name most into your resume",
    seed: "They kept listing tools nobody asked for. Matching the skill named most in junior postings that week changed callbacks.",
  },
  {
    slug: "keywords-honestly",
    label: "Mirror keywords you can actually back up",
    seed: "They stuffed every JD keyword. The interview exposed it. Honest mirroring of real skills worked better.",
  },
];

export const FAKE_REAL_LESSONS: readonly RedditMarketingLesson[] = [
  {
    slug: "ghost-posting",
    label: "Ghost jobs that look real",
    seed: "A 'urgent hire' posting was six months old and still 'new' every Monday. Careers page had nothing.",
  },
  {
    slug: "telegram-laptop",
    label: "Telegram / buy equipment scam",
    seed: "A 'recruiter' offered remote work then asked them to buy a laptop from an approved vendor.",
  },
  {
    slug: "talent-pool-evergreen",
    label: "Evergreen talent-pool listings",
    seed: "The role never closed. HR said they were 'building a bench.' Not a scam, just a time sink.",
  },
  {
    slug: "careers-page-check",
    label: "Verify on the company careers page",
    seed: "Job board looked polished. Company site had no matching role. They stopped before applying.",
  },
  {
    slug: "recruiter-linkedin",
    label: "Check the recruiter on LinkedIn",
    seed: "Recruiter profile was two weeks old with stock photos. Real hiring managers had long histories at the company.",
  },
  {
    slug: "pay-for-training",
    label: "Never pay for the job",
    seed: "They asked for a 'certification fee' before onboarding. Classic scam stop sign.",
  },
  {
    slug: "reposted-forever",
    label: "Reposted listings with no real hire",
    seed: "Same posting date flipped every two weeks for months. Glassdoor reviews mentioned the same ghost role.",
  },
  {
    slug: "weird-apply-domain",
    label: "Weird apply domains and Google Forms",
    seed: "Apply button went to a random form, not Greenhouse/Lever/Ashby. That was enough to walk away.",
  },
];

export function pickLesson(
  pool: readonly RedditMarketingLesson[],
  usedSlugs: ReadonlySet<string>,
  salt: number,
): RedditMarketingLesson {
  const fresh = pool.filter((lesson) => !usedSlugs.has(lesson.slug));
  const choices = fresh.length > 0 ? fresh : [...pool];
  return choices[Math.abs(salt) % choices.length] ?? pool[0];
}
