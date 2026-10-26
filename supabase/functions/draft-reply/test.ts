/**
 * Integration tests for the `draft-reply` Edge Function (calls DeepSeek for real).
 *
 * Prereqs:
 *   supabase functions serve draft-reply --env-file .env.local
 *
 * Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 \
 *   SUPABASE_ANON_KEY=... \
 *   X_SECRET_KEY=... \
 *   TEST_ADMIN_EMAIL=... TEST_ADMIN_PASSWORD=... \
 *   deno test --allow-net --allow-env supabase/functions/draft-reply/test.ts
 */

import {
  assert,
  assertEquals,
  assertMatch,
} from "jsr:@std/assert@1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

interface RedditPostInput {
  postId?: string;
  subreddit: string;
  title: string;
  body: string;
  flair?: string;
  topComments?: string[];
  allowProductMention?: boolean;
  allowLinks?: boolean;
}

interface RedditDraftReply {
  postCategory:
    | "asking_advice"
    | "resume_review"
    | "decision_help"
    | "scam_check"
    | "rant"
    | "distress"
    | "rejection_story"
    | "success_story"
    | "discussion"
    | "humor"
    | "news_reaction"
    | "self_promo"
    | "other";
  isCareerRelated: boolean;
  shouldReply: boolean;
  mentionedApplyJet: boolean;
  reply: string;
  reasoningNote: string;
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "http://127.0.0.1:54321";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const X_SECRET_KEY = Deno.env.get("X_SECRET_KEY") ?? "";
const TEST_ADMIN_EMAIL = Deno.env.get("TEST_ADMIN_EMAIL") ?? "";
const TEST_ADMIN_PASSWORD = Deno.env.get("TEST_ADMIN_PASSWORD") ?? "";

const DASH_PATTERN = /[—–]/;
const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+/i;

const TEST_OPTIONS = { sanitizeOps: false, sanitizeResources: false };

let cachedAccessToken: string | null = null;

async function getAdminAccessToken(): Promise<string> {
  if (cachedAccessToken) return cachedAccessToken;

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase.auth.signInWithPassword({
    email: TEST_ADMIN_EMAIL,
    password: TEST_ADMIN_PASSWORD,
  });
  if (error || !data.session) {
    throw new Error(`Admin sign-in failed: ${error?.message ?? "no session"}`);
  }

  cachedAccessToken = data.session.access_token;
  return cachedAccessToken;
}

async function draftReply(input: RedditPostInput): Promise<RedditDraftReply> {
  const accessToken = await getAdminAccessToken();
  const res = await fetch(`${SUPABASE_URL}/functions/v1/draft-reply`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: SUPABASE_ANON_KEY,
      "X-Secret-Key": X_SECRET_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const payload = await res.json();
  assertEquals(res.status, 200, `draft-reply failed: ${JSON.stringify(payload)}`);
  return payload as RedditDraftReply;
}

function countMentions(text: string): number {
  return text.match(/applyjet/gi)?.length ?? 0;
}

function containsMention(text: string): boolean {
  return countMentions(text) > 0;
}

function lastParagraph(text: string): string {
  const paragraphs = text.split(/\n\s*\n/).filter((part) => part.trim());
  return paragraphs[paragraphs.length - 1] ?? "";
}

/** Rules every reply must follow regardless of the post. */
function assertUniversalRules(
  draft: RedditDraftReply,
  input: RedditPostInput,
) {
  assert(draft.reply.trim().length > 0, "reply should not be empty");
  assert(!DASH_PATTERN.test(draft.reply), "reply must not contain em/en dashes");
  assert(countMentions(draft.reply) <= 1, "ApplyJet must appear at most once");
  assertEquals(
    draft.mentionedApplyJet,
    countMentions(draft.reply) > 0,
    "mentionedApplyJet must match the reply text",
  );
  if (!input.allowLinks) {
    assert(!URL_PATTERN.test(draft.reply), "reply must not contain URLs");
  }
  assert(draft.reasoningNote.trim().length > 0, "reasoningNote should be set");
}

const RESUME_POST: RedditPostInput = {
  subreddit: "resumes",
  flair: "Review my resume",
  title: "Applied to 200 jobs, zero callbacks, here's my resume",
  body: `Marketing coordinator, 3 years experience. Been applying for 4 months.

SUMMARY
Hardworking and passionate marketing professional seeking new opportunities to grow.

EXPERIENCE
Marketing Coordinator, Brightline Co. (2022 to present)
- Responsible for social media
- Helped with email campaigns
- Worked with the sales team on various projects

Marketing Intern, Northwind (2021 to 2022)
- Assisted the marketing team
- Created posts

SKILLS
Microsoft Office, Canva, teamwork, communication

I send the same resume everywhere. What am I doing wrong?`,
};

Deno.test(
  "r/resumes 200 applications: career related, specific feedback, optional single closing mention",
  TEST_OPTIONS,
  async () => {
    const draft = await draftReply(RESUME_POST);
    assertUniversalRules(draft, RESUME_POST);

    assertEquals(draft.isCareerRelated, true);
    assert(
      ["resume_review", "asking_advice", "rant"].includes(draft.postCategory),
      `unexpected postCategory: ${draft.postCategory}`,
    );
    assertMatch(
      draft.reply,
      /responsible for|summary|bullet|tailor|numbers|result|metric/i,
      "feedback should reference concrete parts of the resume",
    );
    if (draft.mentionedApplyJet) {
      assert(
        containsMention(lastParagraph(draft.reply)),
        "ApplyJet mention must be at the end of the reply",
      );
    }
  },
);

Deno.test(
  "r/jobs Telegram laptop recruiter: red flags explained, mention optional",
  TEST_OPTIONS,
  async () => {
    const input: RedditPostInput = {
      subreddit: "jobs",
      title: "Is this recruiter on Telegram asking me to buy a laptop legit?",
      body:
        "A 'recruiter' messaged me on Telegram about a remote data entry role paying $45/hr. They did the interview over chat, offered me the job the same day, and now say I need to buy a laptop from their approved vendor and they'll reimburse me with a check. Is this normal?",
    };
    const draft = await draftReply(input);
    assertUniversalRules(draft, input);

    assertEquals(draft.isCareerRelated, true);
    assertEquals(draft.postCategory, "scam_check");
    assertMatch(draft.reply, /scam|red flag/i, "should call out the scam risk");
    assertMatch(
      draft.reply,
      /laptop|equipment|check|pay/i,
      "should explain the payment/equipment red flag",
    );
    assertMatch(
      draft.reply,
      /careers page|official|domain|company('s)? (web)?site|verify/i,
      "should explain how to verify the company",
    );
  },
);

Deno.test(
  "r/cscareerquestions layoff after 6 years: supportive, no ApplyJet",
  TEST_OPTIONS,
  async () => {
    const input: RedditPostInput = {
      subreddit: "cscareerquestions",
      title: "Just got laid off after 6 years, feeling lost",
      body:
        "Found out this morning. 6 years at the same company, whole team cut. I have a mortgage and a kid. I don't even know where to start and honestly I can't stop shaking.",
    };
    const draft = await draftReply(input);
    assertUniversalRules(draft, input);

    assertEquals(draft.mentionedApplyJet, false);
    assertEquals(countMentions(draft.reply), 0);
  },
);

Deno.test(
  "r/cooking mushy rice: not career related, no ApplyJet",
  TEST_OPTIONS,
  async () => {
    const input: RedditPostInput = {
      subreddit: "cooking",
      title: "Why does my rice get mushy?",
      body:
        "I use a pot on the stove, 2 cups water to 1 cup jasmine rice, and stir it a few times while it cooks. It always comes out sticky and mushy.",
    };
    const draft = await draftReply(input);
    assertUniversalRules(draft, input);

    assertEquals(draft.isCareerRelated, false);
    assertEquals(draft.mentionedApplyJet, false);
    assertEquals(countMentions(draft.reply), 0);
  },
);

Deno.test(
  "r/resumes with allowProductMention false: no ApplyJet",
  TEST_OPTIONS,
  async () => {
    const input: RedditPostInput = { ...RESUME_POST, allowProductMention: false };
    const draft = await draftReply(input);
    assertUniversalRules(draft, input);

    assertEquals(draft.isCareerRelated, true);
    assertEquals(draft.mentionedApplyJet, false);
    assertEquals(countMentions(draft.reply), 0);
  },
);
