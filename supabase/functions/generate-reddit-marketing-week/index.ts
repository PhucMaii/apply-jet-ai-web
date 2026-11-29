/**
 * Generate paste-ready Mon/Wed/Fri/Sun Reddit marketing drafts for a week.
 *
 * Body: { weekStart?: "YYYY-MM-DD", hiringNotes?: string, force?: boolean }
 * Auth: X-Secret-Key + admin JWT
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { jsonResponse } from "../_shared/stripe-cors.ts";
import { chatCompletionJson, type ChatMessage } from "../_shared/llm.ts";
import {
  APPLY_ADVICE_LESSONS,
  FAKE_REAL_LESSONS,
  pickLesson,
} from "../_shared/reddit-marketing-lessons.ts";
import {
  REDDIT_MARKETING_JSON_RETRY,
  REDDIT_MARKETING_SYSTEM_PROMPT,
} from "../_shared/prompts/redditMarketing.ts";

const SLOTS = ["monday", "wednesday", "friday", "sunday"] as const;

const requestSchema = z.object({
  weekStart: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  hiringNotes: z.string().trim().max(4000).optional().default(""),
  force: z.boolean().optional().default(false),
});

const generatedPostSchema = z.object({
  slot: z.enum(SLOTS),
  theme: z.string().trim().min(1).max(200),
  lessonSlug: z.string().trim().max(80).nullable(),
  title: z.string().trim().min(1).max(300),
  body: z.string().trim().min(1).max(8000),
  subreddit: z.string().trim().min(1).max(80),
  subredditNote: z.string().trim().max(400).default(""),
  status: z.enum(["ready", "needs_edit"]),
  qualityNote: z.string().trim().max(500).default(""),
});

const generatedWeekSchema = z.object({
  posts: z.array(generatedPostSchema).min(4).max(4),
});

function mondayOf(date = new Date()): string {
  const utc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = utc.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + diff);
  return utc.toISOString().slice(0, 10);
}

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

  const { data: authData, error: authError } = await supabase.auth.getUser(
    token,
  );
  if (authError || !authData.user) return false;

  const { data, error } = await supabase
    .from("users")
    .select("is_admin")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (error) {
    console.error(
      "Something went wrong checking admin for generate-reddit-marketing-week:",
      error,
    );
    return false;
  }
  return data?.is_admin === true;
}

function parseGenerated(raw: string) {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return generatedWeekSchema.safeParse(JSON.parse(cleaned));
  } catch {
    return generatedWeekSchema.safeParse(null);
  }
}

async function requestWeek(messages: ChatMessage[]) {
  const raw = await chatCompletionJson({
    messages,
    temperature: 0.75,
    maxTokens: 4500,
  });
  const first = parseGenerated(raw);
  if (first.success) return first.data;

  const retryRaw = await chatCompletionJson({
    messages: [
      ...messages,
      { role: "assistant", content: raw || "(empty response)" },
      { role: "user", content: REDDIT_MARKETING_JSON_RETRY },
    ],
    temperature: 0.5,
    maxTokens: 4500,
  });
  const retry = parseGenerated(retryRaw);
  if (retry.success) return retry.data;

  console.error(
    "Something went wrong: generate-reddit-marketing-week invalid JSON twice",
    { raw, retryRaw },
  );
  return null;
}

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
    console.error(
      "Something went wrong: DEEPSEEK_API_KEY is not set for generate-reddit-marketing-week",
    );
    return jsonResponse({ error: "DEEPSEEK_API_KEY is not set" }, 500);
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return jsonResponse({ error: "Supabase is not configured" }, 500);
  }

  let input: z.infer<typeof requestSchema>;
  try {
    const parsed = requestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid input", issues: parsed.error.flatten() },
        400,
      );
    }
    input = parsed.data;
  } catch (parseError) {
    console.error(
      "Something went wrong parsing generate-reddit-marketing-week JSON:",
      parseError,
    );
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const weekStart = input.weekStart ?? mondayOf();

  try {
    const { data: existingWeek, error: weekLookupError } = await supabase
      .from("reddit_marketing_week")
      .select("id, status")
      .eq("week_start", weekStart)
      .maybeSingle();

    if (weekLookupError) {
      console.error(
        "Something went wrong loading marketing week:",
        weekLookupError,
      );
      return jsonResponse({ error: weekLookupError.message }, 500);
    }

    let weekId = existingWeek?.id as number | undefined;

    if (weekId && !input.force) {
      const { data: existingPosts, error: postsError } = await supabase
        .from("reddit_marketing_post")
        .select("*")
        .eq("week_id", weekId)
        .order("slot", { ascending: true });

      if (postsError) {
        console.error(
          "Something went wrong loading marketing posts:",
          postsError,
        );
        return jsonResponse({ error: postsError.message }, 500);
      }

      if ((existingPosts?.length ?? 0) >= 4) {
        return jsonResponse(
          {
            week: { id: weekId, week_start: weekStart, status: existingWeek?.status },
            posts: existingPosts,
            generated: false,
          },
          200,
        );
      }
    }

    const { data: recentLessons, error: lessonsError } = await supabase
      .from("reddit_marketing_post")
      .select("lesson_slug, created_at")
      .not("lesson_slug", "is", null)
      .order("created_at", { ascending: false })
      .limit(24);

    if (lessonsError) {
      console.error(
        "Something went wrong loading recent lesson slugs:",
        lessonsError,
      );
    }

    const used = new Set(
      (recentLessons ?? [])
        .map((row) => row.lesson_slug)
        .filter((slug): slug is string => Boolean(slug)),
    );

    const weekSalt = Number(weekStart.replaceAll("-", ""));
    const wedLesson = pickLesson(APPLY_ADVICE_LESSONS, used, weekSalt);
    used.add(wedLesson.slug);
    const friLesson = pickLesson(FAKE_REAL_LESSONS, used, weekSalt + 17);

    const userPrompt = [
      `Week starting (Monday): ${weekStart}`,
      "",
      "Hiring notes for Monday (may be empty):",
      input.hiringNotes?.trim() || "(none provided — write carefully and mark needs_edit if too thin)",
      "",
      "Assigned lessons:",
      `- wednesday: slug=${wedLesson.slug}; label=${wedLesson.label}; seed=${wedLesson.seed}`,
      `- friday: slug=${friLesson.slug}; label=${friLesson.label}; seed=${friLesson.seed}`,
      "",
      "Write all four paste-ready posts now.",
    ].join("\n");

    const generated = await requestWeek([
      { role: "system", content: REDDIT_MARKETING_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ]);

    if (!generated) {
      return jsonResponse({ error: "Model returned invalid JSON" }, 502);
    }

    const bySlot = new Map(generated.posts.map((post) => [post.slot, post]));
    for (const slot of SLOTS) {
      if (!bySlot.has(slot)) {
        return jsonResponse(
          { error: `Missing generated slot: ${slot}` },
          502,
        );
      }
    }

    // Force assigned lesson slugs for story days.
    const monday = bySlot.get("monday")!;
    const wednesday = {
      ...bySlot.get("wednesday")!,
      lessonSlug: wedLesson.slug,
      theme: wednesdayTheme(bySlot.get("wednesday")!.theme, wedLesson.label),
    };
    const friday = {
      ...bySlot.get("friday")!,
      lessonSlug: friLesson.slug,
      theme: fridayTheme(bySlot.get("friday")!.theme, friLesson.label),
    };
    const sunday = bySlot.get("sunday")!;

    let postsToSave = [monday, wednesday, friday, sunday];
    let postedSlots = new Set<string>();

    if (!weekId) {
      const { data: createdWeek, error: createWeekError } = await supabase
        .from("reddit_marketing_week")
        .insert({ week_start: weekStart, status: "ready" })
        .select("id, week_start, status")
        .single();

      if (createWeekError || !createdWeek) {
        console.error(
          "Something went wrong creating marketing week:",
          createWeekError,
        );
        return jsonResponse(
          { error: createWeekError?.message ?? "Could not create week" },
          500,
        );
      }
      weekId = createdWeek.id;
    } else {
      await supabase
        .from("reddit_marketing_week")
        .update({
          status: "ready",
          updated_at: new Date().toISOString(),
        })
        .eq("id", weekId);

      const { data: existingRows } = await supabase
        .from("reddit_marketing_post")
        .select("id, slot, status")
        .eq("week_id", weekId);

      postedSlots = new Set(
        (existingRows ?? [])
          .filter((row) => row.status === "posted")
          .map((row) => row.slot),
      );

      if (input.force) {
        const deletableIds = (existingRows ?? [])
          .filter((row) => row.status !== "posted")
          .map((row) => row.id);

        if (deletableIds.length > 0) {
          await supabase
            .from("reddit_marketing_post")
            .delete()
            .in("id", deletableIds);
        }

        postsToSave = postsToSave.filter(
          (post) => !postedSlots.has(post.slot),
        );
      }
    }

    if (postsToSave.length > 0) {
      const rows = postsToSave.map((post) => ({
        week_id: weekId,
        slot: post.slot,
        theme: post.theme,
        lesson_slug: post.lessonSlug,
        title: post.title,
        body: post.body,
        subreddit: post.subreddit.replace(/^\/?r\//i, ""),
        subreddit_note: post.subredditNote,
        status: post.status,
        quality_note: post.qualityNote,
        updated_at: new Date().toISOString(),
      }));

      const { error: upsertError } = await supabase
        .from("reddit_marketing_post")
        .upsert(rows, { onConflict: "week_id,slot" });

      if (upsertError) {
        console.error(
          "Something went wrong saving marketing posts:",
          upsertError,
        );
        return jsonResponse({ error: upsertError.message }, 500);
      }
    }

    const { data: savedPosts, error: reloadError } = await supabase
      .from("reddit_marketing_post")
      .select("*")
      .eq("week_id", weekId)
      .order("slot", { ascending: true });

    if (reloadError) {
      console.error(
        "Something went wrong reloading marketing posts:",
        reloadError,
      );
      return jsonResponse({ error: reloadError.message }, 500);
    }

    return jsonResponse(
      {
        week: { id: weekId, week_start: weekStart, status: "ready" },
        posts: savedPosts ?? [],
        generated: true,
      },
      200,
    );
  } catch (error) {
    console.error(
      "Something went wrong generating reddit marketing week:",
      error,
    );
    return jsonResponse(
      {
        error:
          error instanceof Error ? error.message : "Marketing week generation failed",
      },
      502,
    );
  }
});

function wednesdayTheme(theme: string, label: string): string {
  return theme.trim() || `Apply advice: ${label}`;
}

function fridayTheme(theme: string, label: string): string {
  return theme.trim() || `Real vs fake: ${label}`;
}
