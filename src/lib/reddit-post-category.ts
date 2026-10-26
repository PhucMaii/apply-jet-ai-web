/** Categories from draft-reply STEP 1 — keep in sync with the Edge prompt. */

export const REDDIT_POST_CATEGORIES = [
	"asking_advice",
	"resume_review",
	"decision_help",
	"scam_check",
	"rant",
	"distress",
	"rejection_story",
	"success_story",
	"discussion",
	"humor",
	"news_reaction",
	"self_promo",
	"other",
] as const

export type RedditPostCategory = (typeof REDDIT_POST_CATEGORIES)[number]

const CATEGORY_LABELS: Record<RedditPostCategory, string> = {
	asking_advice: "Asking advice",
	resume_review: "Resume review",
	decision_help: "Decision help",
	scam_check: "Scam check",
	rant: "Rant",
	distress: "Distress",
	rejection_story: "Rejection story",
	success_story: "Success story",
	discussion: "Discussion",
	humor: "Humor",
	news_reaction: "News reaction",
	self_promo: "Self promo",
	other: "Other",
}

const CATEGORY_SET = new Set<string>(REDDIT_POST_CATEGORIES)

export function isRedditPostCategory(
	value: string | null | undefined,
): value is RedditPostCategory {
	return Boolean(value && CATEGORY_SET.has(value))
}

export function formatRedditPostCategory(
	value: string | null | undefined,
): string | null {
	if (!value) return null
	if (isRedditPostCategory(value)) return CATEGORY_LABELS[value]
	return value.replaceAll("_", " ")
}
