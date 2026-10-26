export const OUTREACH_QUERY_KEYS = {
	posts: ["outreach", "posts"] as const,
	replyStatuses: ["outreach", "reply-statuses"] as const,
	stats: ["outreach", "stats"] as const,
	draft: (postId: string) => ["outreach", "draft", postId] as const,
	all: ["outreach"] as const,
} as const

/** Keep tab switches snappy; manual Refresh / Fetch still invalidate. */
export const OUTREACH_STALE_MS = 5 * 60 * 1000
