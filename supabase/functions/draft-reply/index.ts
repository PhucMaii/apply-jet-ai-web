/**
 * Generate a DRAFT Reddit reply for a human to review. Never posts to Reddit.
 *
 * Body: RedditPostInput
 * Returns: RedditDraftReply
 * Auth: X-Secret-Key header + signed-in user with users.is_admin = true.
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { jsonResponse } from "../_shared/stripe-cors.ts";
import { chatCompletionJson, type ChatMessage } from "../_shared/llm.ts";
import { ocrImageUrls } from "../_shared/gemini-ocr.ts";
import {
  APPLYJET_MENTION_CATEGORIES,
  REDDIT_POST_CATEGORIES,
} from "../_shared/reddit-post-category.ts";
import { collectRedditImageUrls } from "../_shared/reddit-image-urls.ts";
import {
  REDDIT_REPLY_JSON_RETRY_INSTRUCTION,
  REDDIT_REPLY_NO_MENTION_INSTRUCTION,
  REDDIT_REPLY_SYSTEM_PROMPT,
} from "../_shared/prompts/redditReply.ts";

const MAX_BODY_CHARS = 6000;
const MAX_TITLE_CHARS = 400;
const MAX_TOP_COMMENTS = 10;
const MAX_COMMENT_CHARS = 800;
const MAX_IMAGE_URLS_INPUT = 8;
const MAX_OCR_CHARS_TOTAL = 8000;
const OCR_SKIPPED_NOTE =
  "Attached images could not be read; draft is based on title and body only.";

const MENTION_STRIPPED_NOTE =
  "ApplyJet was removed in post-processing because a product mention is not allowed for this post.";

const redditPostInputSchema = z
  .object({
    postId: z.string().trim().min(1).max(100).optional(),
    subreddit: z
      .string()
      .trim()
      .min(1, "subreddit is required")
      .transform((value) => value.replace(/^\/?r\//i, "")),
    title: z.string().trim().max(MAX_TITLE_CHARS).default(""),
    body: z
      .string()
      .default("")
      .transform((value) => value.trim().slice(0, MAX_BODY_CHARS)),
    flair: z.string().trim().max(100).optional(),
    topComments: z
      .array(z.string())
      .optional()
      .transform((comments) =>
        (comments ?? [])
          .map((comment) => comment.trim().slice(0, MAX_COMMENT_CHARS))
          .filter(Boolean)
          .slice(0, MAX_TOP_COMMENTS)
      ),
    allowProductMention: z.boolean().default(true),
    allowLinks: z.boolean().default(false),
    url: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .transform((value) => value || undefined),
    imageUrls: z
      .array(z.string().trim().max(2000))
      .max(MAX_IMAGE_URLS_INPUT)
      .optional()
      .transform((urls) =>
        (urls ?? []).map((url) => url.trim()).filter(Boolean),
      ),
  })
  .refine((input) => input.title.length > 0 || input.body.length > 0, {
    message: "title or body is required",
  });

type RedditPostInput = z.infer<typeof redditPostInputSchema>;

const redditDraftReplySchema = z.object({
  postCategory: z.enum(REDDIT_POST_CATEGORIES),
  isCareerRelated: z.boolean(),
  shouldReply: z.boolean(),
  mentionedApplyJet: z.boolean(),
  reply: z.string().trim().min(1),
  reasoningNote: z.string().trim(),
});

type RedditDraftReply = z.infer<typeof redditDraftReplySchema>;

type DraftAttempt =
  | { ok: true; draft: RedditDraftReply }
  | { ok: false };

// ---------- Prompt building ----------

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildImageTextBlocks(imageTexts: string[]): string {
  if (imageTexts.length === 0) return "";

  let remaining = MAX_OCR_CHARS_TOTAL;
  const blocks: string[] = [];

  imageTexts.forEach((text, index) => {
    if (remaining <= 0) return;
    const sliced = text.slice(0, remaining).trim();
    if (!sliced) return;
    remaining -= sliced.length;
    blocks.push(
      `<image_text index="${index + 1}">${escapeXml(sliced)}</image_text>`,
    );
  });

  return blocks.join("\n");
}

function buildUserContent(
  input: RedditPostInput,
  imageTexts: string[],
): string {
  const comments = input.topComments.length
    ? input.topComments
      .map((comment) => `<comment>${escapeXml(comment)}</comment>`)
      .join("\n")
    : "(none)";

  const settings = JSON.stringify({
    allowProductMention: input.allowProductMention,
    allowLinks: input.allowLinks,
  });

  const imageBlocks = buildImageTextBlocks(imageTexts);
  const lines = [
    `<subreddit>r/${escapeXml(input.subreddit)}</subreddit>`,
    `<flair>${escapeXml(input.flair ?? "(none)")}</flair>`,
    `<title>${escapeXml(input.title || "(no title)")}</title>`,
    `<body>${escapeXml(input.body || "(no body)")}</body>`,
  ];
  if (imageBlocks) {
    lines.push(imageBlocks);
  }
  lines.push(
    `<top_comments>\n${comments}\n</top_comments>`,
    `<settings>${settings}</settings>`,
    "",
    "Write the draft reply and return it as JSON.",
  );
  return lines.join("\n");
}

async function extractImageTexts(
  input: RedditPostInput,
): Promise<{ texts: string[]; attempted: number; succeeded: number }> {
  const imageUrls = collectRedditImageUrls({
    body: input.body,
    imageUrls: input.imageUrls,
    url: input.url,
  });

  if (imageUrls.length === 0) {
    return { texts: [], attempted: 0, succeeded: 0 };
  }

  const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
  if (!geminiApiKey) {
    console.error(
      "Something went wrong: GEMINI_API_KEY is not set for draft-reply OCR; continuing text-only",
    );
    return { texts: [], attempted: imageUrls.length, succeeded: 0 };
  }

  const result = await ocrImageUrls(imageUrls, geminiApiKey);
  return {
    texts: result.texts,
    attempted: result.attempted,
    succeeded: result.succeeded,
  };
}

// ---------- LLM call + validation ----------

function parseDraft(raw: string): RedditDraftReply | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  if (!cleaned) return null;

  try {
    const result = redditDraftReplySchema.safeParse(JSON.parse(cleaned));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/** One LLM call; if the JSON is invalid, retry once with a correction message. */
async function requestDraft(messages: ChatMessage[]): Promise<DraftAttempt> {
  const raw = await chatCompletionJson({ messages });
  const draft = parseDraft(raw);
  if (draft) return { ok: true, draft };

  const retryRaw = await chatCompletionJson({
    messages: [
      ...messages,
      { role: "assistant", content: raw || "(empty response)" },
      { role: "user", content: REDDIT_REPLY_JSON_RETRY_INSTRUCTION },
    ],
  });
  const retryDraft = parseDraft(retryRaw);
  if (retryDraft) return { ok: true, draft: retryDraft };

  console.error("Something went wrong: draft-reply returned invalid JSON twice", {
    raw,
    retryRaw,
  });
  return { ok: false };
}

// ---------- Post-processing ----------

function containsProductName(text: string): boolean {
  return /applyjet/i.test(text);
}

function countProductMentions(text: string): number {
  return text.match(/applyjet/gi)?.length ?? 0;
}

function replaceDashes(text: string): string {
  return text
    .replace(/^(\s*)[–—](\s+)/gm, "$1-$2")
    .replace(/(\d)\s*[–—]\s*(\d)/g, "$1 to $2")
    .replace(/\s*[–—]\s*(?=\n|$)/g, ".")
    .replace(/\s*[–—]\s*/g, ", ");
}

function stripUrls(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|www\.)[^)]*\)/gi, "$1")
    .replace(/\b(?:https?:\/\/|www\.)[^\s)>\]]+/gi, "")
    .replace(/\(\s*\)/g, "");
}

function splitSentences(line: string): string[] {
  return line.split(/(?<=[.!?])\s+/);
}

/** Drops every sentence matching `shouldDrop`, keeping line and paragraph breaks. */
function removeSentences(
  text: string,
  shouldDrop: (sentence: string, position: string) => boolean,
): string {
  return text
    .split("\n")
    .map((line, lineIndex) =>
      splitSentences(line)
        .filter((sentence, sentenceIndex) =>
          !shouldDrop(sentence, `${lineIndex}:${sentenceIndex}`)
        )
        .join(" ")
    )
    .join("\n");
}

/** Keeps only the last sentence that names ApplyJet (the closing note). */
function keepSingleMention(text: string): string {
  if (countProductMentions(text) <= 1) return text;

  let lastPosition = "";
  text.split("\n").forEach((line, lineIndex) => {
    splitSentences(line).forEach((sentence, sentenceIndex) => {
      if (containsProductName(sentence)) {
        lastPosition = `${lineIndex}:${sentenceIndex}`;
      }
    });
  });

  const withOneSentence = removeSentences(
    text,
    (sentence, position) =>
      containsProductName(sentence) && position !== lastPosition,
  );

  let hasKeptName = false;
  return withOneSentence.replace(/applyjet(?:\s+ai)?/gi, (match) => {
    if (hasKeptName) return "it";
    hasKeptName = true;
    return match;
  });
}

function tidyWhitespace(text: string): string {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/(\S)[ \t]{2,}/g, "$1 ")
    .replace(/[ \t]+([,.!?])/g, "$1")
    .replace(/,\s*,/g, ",")
    .replace(/,\./g, ".")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function postProcessReply(
  reply: string,
  options: { allowLinks: boolean; isMentionAllowed: boolean },
): string {
  let next = replaceDashes(reply);
  if (!options.allowLinks) {
    next = stripUrls(next);
  }
  next = options.isMentionAllowed
    ? keepSingleMention(next)
    : removeSentences(next, containsProductName);
  return tidyWhitespace(next);
}

// ---------- Auth ----------

function createServiceClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey);
}

async function isAdminCaller(req: Request): Promise<boolean> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  const supabase = createServiceClient();
  if (!token || !supabase) return false;

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) return false;

  const { data, error } = await supabase
    .from("users")
    .select("is_admin")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (error) {
    console.error("Something went wrong checking admin for draft-reply:", error);
    return false;
  }
  return data?.is_admin === true;
}

/** Persist classifier category on the fetched post. Soft-fails so drafts still return. */
async function savePostCategory(
  postId: string | undefined,
  postCategory: RedditDraftReply["postCategory"],
): Promise<void> {
  if (!postId) return;

  const supabase = createServiceClient();
  if (!supabase) {
    console.error(
      "Something went wrong: cannot save post_category without service client",
    );
    return;
  }

  const { error } = await supabase
    .from("reddit_posts")
    .update({
      post_category: postCategory,
      updated_at: new Date().toISOString(),
    })
    .eq("post_id", postId);

  if (error) {
    console.error(
      "Something went wrong saving reddit_posts.post_category:",
      error,
    );
  }
}

// ---------- Handler ----------

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return jsonResponse({ message: "OK" }, 200);
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const secretKey = Deno.env.get("X-SECRET-KEY");
  if (!secretKey || req.headers.get("X-Secret-Key") !== secretKey) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  if (!(await isAdminCaller(req))) {
    return jsonResponse({ error: "Admin access required" }, 403);
  }
  if (!Deno.env.get("DEEPSEEK_API_KEY")) {
    console.error("Something went wrong: DEEPSEEK_API_KEY is not set for draft-reply");
    return jsonResponse({ error: "DEEPSEEK_API_KEY is not set" }, 500);
  }

  let input: RedditPostInput;
  try {
    const parsed = redditPostInputSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid input", issues: parsed.error.flatten() },
        400,
      );
    }
    input = parsed.data;
  } catch (parseError) {
    console.error("Something went wrong parsing draft-reply request JSON:", parseError);
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  try {
    const ocr = await extractImageTexts(input);
    const ocrFailed = ocr.attempted > 0 && ocr.succeeded === 0;

    const baseMessages: ChatMessage[] = [
      { role: "system", content: REDDIT_REPLY_SYSTEM_PROMPT },
      { role: "user", content: buildUserContent(input, ocr.texts) },
    ];

    const firstAttempt = await requestDraft(baseMessages);
    if (!firstAttempt.ok) {
      return jsonResponse({ error: "Model returned invalid JSON" }, 502);
    }

    let draft = firstAttempt.draft;
    const isMentionAllowed =
      input.allowProductMention &&
      draft.isCareerRelated &&
      APPLYJET_MENTION_CATEGORIES.has(draft.postCategory);

    if (!isMentionAllowed && containsProductName(draft.reply)) {
      const strictAttempt = await requestDraft([
        ...baseMessages,
        { role: "assistant", content: JSON.stringify(draft) },
        { role: "user", content: REDDIT_REPLY_NO_MENTION_INSTRUCTION },
      ]);
      if (strictAttempt.ok) {
        draft = {
          ...strictAttempt.draft,
          postCategory: draft.postCategory,
          isCareerRelated: draft.isCareerRelated,
          shouldReply: draft.shouldReply,
        };
      }
    }

    const wasMentionStripped = !isMentionAllowed &&
      containsProductName(draft.reply);

    const reply = postProcessReply(draft.reply, {
      allowLinks: input.allowLinks,
      isMentionAllowed,
    });

    if (!reply) {
      console.error("Something went wrong: draft-reply was empty after post-processing", {
        rawReply: draft.reply,
      });
      return jsonResponse({ error: "Draft was empty after post-processing" }, 502);
    }

    let reasoningNote = wasMentionStripped
      ? MENTION_STRIPPED_NOTE
      : draft.reasoningNote;
    if (ocrFailed) {
      reasoningNote = reasoningNote
        ? `${OCR_SKIPPED_NOTE} ${reasoningNote}`
        : OCR_SKIPPED_NOTE;
    }

    const result: RedditDraftReply = {
      postCategory: draft.postCategory,
      isCareerRelated: draft.isCareerRelated,
      shouldReply: draft.shouldReply,
      mentionedApplyJet: containsProductName(reply),
      reply,
      reasoningNote: replaceDashes(reasoningNote),
    };

    await savePostCategory(input.postId, result.postCategory);

    return jsonResponse(result, 200);
  } catch (error) {
    console.error("Something went wrong generating draft reply:", error);
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Draft generation failed" },
      502,
    );
  }
});
