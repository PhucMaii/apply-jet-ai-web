import { EDGE_FUNCTIONS } from "@/lib/constants"
import { invokeEdgeFunction } from "@/lib/edge-function"
import { collectRedditImageUrls } from "@/lib/reddit-image-urls"
import type { RedditPostCategory } from "@/lib/reddit-post-category"
import { supabase } from "@/lib/supabase"
import type { RedditPostRow } from "@/hooks/use-reddit-posts"
import type { Tables } from "@/types/database"

/** Response shape of the `draft-reply` Edge Function. */
export interface RedditDraftReply {
	postCategory: RedditPostCategory
	isCareerRelated: boolean
	shouldReply: boolean
	mentionedApplyJet: boolean
	reply: string
	reasoningNote: string
}

export interface RedditDraftOptions {
	allowProductMention: boolean
	allowLinks: boolean
}

export type RedditReplyRow = Tables<"reddit_reply">

const REDDIT_REPLY_STATUS = {
	draft: "draft",
	replied: "replied",
} as const

/**
 * Asks the `draft-reply` Edge Function for a draft, then inserts it into
 * `reddit_reply` with status `draft`. Nothing is posted to Reddit.
 * The Edge Function also writes `post_category` onto `reddit_posts`.
 */
export async function generateRedditDraftReply(
	post: Pick<
		RedditPostRow,
		"post_id" | "subreddit" | "title" | "selftext" | "url"
	>,
	options: RedditDraftOptions,
): Promise<{ draft: RedditDraftReply; saved: RedditReplyRow }> {
	const body = post.selftext ?? ""
	const imageUrls = collectRedditImageUrls({
		body,
		url: post.url,
	})

	const result = await invokeEdgeFunction<RedditDraftReply>(
		EDGE_FUNCTIONS.draftReply,
		{
			postId: post.post_id,
			subreddit: post.subreddit,
			title: post.title,
			body,
			url: post.url ?? undefined,
			imageUrls,
			allowProductMention: options.allowProductMention,
			allowLinks: options.allowLinks,
		},
	)

	if (!result.ok) {
		throw new Error(result.message)
	}
	if (!result.data?.reply) {
		throw new Error("Draft reply was empty")
	}

	const draft = result.data
	const saved = await saveRedditDraftReply(post.post_id, draft)
	return { draft, saved }
}

export async function saveRedditDraftReply(
	postId: string,
	draft: RedditDraftReply,
): Promise<RedditReplyRow> {
	const { data, error } = await supabase
		.from("reddit_reply")
		.insert({
			post_id: postId,
			post_intent: draft.postCategory,
			is_career_related: draft.isCareerRelated,
			mentioned_apply_jet: draft.mentionedApplyJet,
			reply: draft.reply,
			reasoning_note: draft.reasoningNote,
			status: REDDIT_REPLY_STATUS.draft,
		})
		.select("*")
		.single()

	if (error) {
		console.error("Something went wrong saving Reddit draft reply:", error)
		throw new Error(error.message)
	}
	if (!data) {
		throw new Error("Draft reply was not saved")
	}

	return data
}

/**
 * Prefer an open draft; otherwise the most recent reply (including replied).
 * Used to restore the panel after reload.
 */
export async function getLatestRedditDraftReply(
	postId: string,
): Promise<RedditReplyRow | null> {
	const { data: draft, error: draftError } = await supabase
		.from("reddit_reply")
		.select("*")
		.eq("post_id", postId)
		.eq("status", REDDIT_REPLY_STATUS.draft)
		.order("created_at", { ascending: false })
		.limit(1)
		.maybeSingle()

	if (draftError) {
		console.error("Something went wrong loading Reddit draft reply:", draftError)
		throw new Error(draftError.message)
	}
	if (draft) return draft

	const { data: latest, error: latestError } = await supabase
		.from("reddit_reply")
		.select("*")
		.eq("post_id", postId)
		.order("created_at", { ascending: false })
		.limit(1)
		.maybeSingle()

	if (latestError) {
		console.error("Something went wrong loading Reddit reply:", latestError)
		throw new Error(latestError.message)
	}

	return latest
}

/** Copying a draft means the human posted it — flip status to replied. */
export async function markRedditReplyAsReplied(
	replyId: number,
): Promise<RedditReplyRow> {
	const { data, error } = await supabase
		.from("reddit_reply")
		.update({
			status: REDDIT_REPLY_STATUS.replied,
			updated_at: new Date().toISOString(),
		})
		.eq("id", replyId)
		.select("*")
		.single()

	if (error) {
		console.error("Something went wrong marking Reddit reply as replied:", error)
		throw new Error(error.message)
	}
	if (!data) {
		throw new Error("Reply status was not updated")
	}

	return data
}

export function redditReplyRowToDraft(row: RedditReplyRow): RedditDraftReply {
	return {
		postCategory: row.post_intent as RedditPostCategory,
		isCareerRelated: row.is_career_related,
		shouldReply: true,
		mentionedApplyJet: row.mentioned_apply_jet,
		reply: row.reply,
		reasoningNote: row.reasoning_note,
	}
}

export { REDDIT_REPLY_STATUS }
