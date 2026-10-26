// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { ApifyClient } from "npm:apify-client";
import { createClient } from "npm:@supabase/supabase-js";

const CRON_SECRET = Deno.env.get("CRON_SECRET");
const REDDIT_ACTOR_ID = "9SchRh78ZcQprr5V8";

const supabaseUrl =
  Deno.env.get("SUPABASE_URL") ?? Deno.env.get("VITE_SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error(
    "SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY are required",
  );
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

const redditActorInput = {
  maxPostsPerSubreddit: 5,
  subreddits: [
    "cscareerquestions",
    "ResumeCoverLetterTips",
    "resumesupport",
    "ResumeExperts",
    "EngineeringResumes",
    "recruitinghell",
    "ResumeUp",
    "jobhunting"
  ] as string[],
  sort: "new",
  timeFilter: "all",
  includeComments: false,
};

interface RedditPostItem {
  _type?: string;
  _subreddit?: string;
  _post_id?: string;
  _status?: string;
  title?: string;
  author?: string | null;
  score?: number;
  upvote_ratio?: number;
  num_comments?: number;
  createdAt?: string | null;
  editedAt?: string | null;
  created_utc?: number | null;
  permalink?: string | null;
  url?: string | null;
  selftext?: string | null;
  domain?: string | null;
  is_self?: boolean;
  over_18?: boolean;
  spoiler?: boolean;
  stickied?: boolean;
  locked?: boolean;
  num_crossposts?: number;
  subreddit_subscribers?: number | null;
  [key: string]: unknown;
}

async function fetchRedditPosts() {
  const token = Deno.env.get("APIFY_TOKEN");
  if (!token) {
    throw new Error("APIFY_TOKEN is not set");
  }

  const client = new ApifyClient({ token });

  const run = await client.actor(REDDIT_ACTOR_ID).call(redditActorInput);

  console.log("Results from dataset");
  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  items.forEach((item) => {
    console.dir(item);
  });

  return items as RedditPostItem[];
}

function mapRedditPostToRow(item: RedditPostItem) {
  const postId = item._post_id?.trim();
  const subreddit = item._subreddit?.trim();
  const title = item.title?.trim();

  if (!postId || !subreddit || !title) {
    return null;
  }

  return {
    post_id: postId,
    subreddit,
    post_type: item._type ?? "post",
    status: item._status ?? "found",
    title,
    author: item.author ?? null,
    score: item.score ?? 0,
    upvote_ratio: item.upvote_ratio ?? null,
    num_comments: item.num_comments ?? 0,
    created_at: item.createdAt ?? null,
    edited_at: item.editedAt ?? null,
    created_utc: item.created_utc ?? null,
    permalink: item.permalink ?? null,
    url: item.url ?? null,
    selftext: item.selftext ?? null,
    domain: item.domain ?? null,
    is_self: item.is_self ?? false,
    over_18: item.over_18 ?? false,
    spoiler: item.spoiler ?? false,
    stickied: item.stickied ?? false,
    locked: item.locked ?? false,
    num_crossposts: item.num_crossposts ?? 0,
    subreddit_subscribers: item.subreddit_subscribers ?? null,
    raw: item,
    updated_at: new Date().toISOString(),
  };
}

async function saveRedditPosts(items: RedditPostItem[]) {
  const rows = items
    .map(mapRedditPostToRow)
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (rows.length === 0) {
    console.log("No valid Reddit posts to save");
    return { saved: 0, skipped: items.length };
  }

  const { error } = await supabase
    .from("reddit_posts")
    .upsert(rows, { onConflict: "post_id" });

  if (error) {
    console.error("Something went wrong saving Reddit posts:", error);
    throw new Error(error.message);
  }

  return {
    saved: rows.length,
    skipped: items.length - rows.length,
  };
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, x-secret-key, content-type",
};

function isAuthorized(req: Request): boolean {
  const authHeader = req.headers.get("Authorization");
  if (CRON_SECRET && authHeader === `Bearer ${CRON_SECRET}`) {
    return true;
  }

  const expectedSecret = Deno.env.get("X-SECRET-KEY");
  const providedSecret = req.headers.get("X-Secret-Key");
  if (expectedSecret && providedSecret === expectedSecret) {
    return true;
  }

  return false;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (!isAuthorized(req)) {
    return jsonResponse({ error: "unauthorized" }, 401);
  }

  try {
    const items = await fetchRedditPosts();
    console.log(`Fetched ${items.length} Reddit posts`);

    const result = await saveRedditPosts(items);
    console.log(
      `Saved ${result.saved} posts to reddit_posts` +
        (result.skipped > 0 ? ` (skipped ${result.skipped})` : ""),
    );
    return jsonResponse({
      ok: true,
      fetched: items.length,
      saved: result.saved,
      skipped: result.skipped,
    });
  } catch (error) {
    console.error("Something went wrong:", error);
    return jsonResponse(
      {
        ok: false,
        error: (error as Error).message,
      },
      500,
    );
  }
});

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/fetch-reddit-posts' \
    --header 'Authorization: Bearer eyJhbGciOiJFUzI1NiIsImtpZCI6ImI4MTI2OWYxLTIxZDgtNGYyZS1iNzE5LWMyMjQwYTg0MGQ5MCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjIxMDg3NTA3MDB9.5XuDKuxLIJdtzDcDzBgSC_pCaO3iUrC2Jv3fdJGp49ByVDmpTumhFgNy5pguRkBFNvNfnje3ini9-7NJziUakQ' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
