export const REDDIT_SORT = {
	time: "time",
	score: "score",
	comments: "comments",
	subreddit: "subreddit",
} as const

export type RedditSort = (typeof REDDIT_SORT)[keyof typeof REDDIT_SORT]

export const REDDIT_SORT_OPTIONS = [
	{ value: REDDIT_SORT.time, label: "New" },
	{ value: REDDIT_SORT.score, label: "Top" },
	{ value: REDDIT_SORT.comments, label: "Comments" },
	{ value: REDDIT_SORT.subreddit, label: "Subreddit" },
] as const

export const ADMIN_REDDIT_COPY = {
	title: "Reddit outreach",
	description:
		"Find high-signal threads, draft helpful replies, and open Reddit to post — built for ApplyJet outreach.",
	emptyTitle: "No Reddit posts yet",
	emptyDescription:
		"Run the seed script or fetch function to populate this table.",
	loadErrorTitle: "Could not load posts",
	reload: "Reload",
	fetchTest: "Test fetch",
	fetching: "Fetching…",
	fetchSuccess: "Fetch complete",
	fetchFailed: "Fetch failed",
	searchPlaceholder: "Search title, body, or author…",
	allSubreddits: "All subs",
	sortLabel: "Sort",
	postCount: (count: number) =>
		count === 1 ? "1 post" : `${count} posts`,
	openPost: "Open on Reddit",
	draftReply: "Draft reply",
	hideDraft: "Hide draft",
	draftTitle: "Draft reply",
	draftHint:
		"Write a helpful reply first. Soft-mention ApplyJet only when it truly fits.",
	draftPlaceholder:
		"Your draft will appear here. AI generation will plug in next…",
	generateDraft: "Generate with AI",
	regenerateDraft: "Regenerate",
	generateFailed: "Could not generate draft",
	draftSaved: "Draft saved",
	savedBadge: "Saved",
	loadingDraft: "Loading saved draft…",
	allowMention: "Allow ApplyJet mention",
	mentionIncluded: "Mentions ApplyJet",
	mentionSkipped: "No ApplyJet mention",
	offTopic: "Not career related",
	whyLabel: "Why:",
	copyDraft: "Copy draft",
	copied: "Copied",
	clearDraft: "Clear",
	noBody: "No post body — title-only thread.",
	upvote: "Upvotes",
	comments: "Comments",
	readMore: "Read more",
	showLess: "Show less",
	noMatchesTitle: "No matching posts",
	noMatchesDescription: "Try another sort, subreddit, or search term.",
	draftSectionLabel: "Comments · your draft",
	generating: "Generating…",
} as const

/** Comments-page URL for a Reddit post (prefer permalink over media `url`). */
export function redditPostHref(
	url: string | null,
	permalink: string | null,
): string | null {
	if (permalink?.startsWith("http")) return permalink
	if (permalink?.startsWith("/")) {
		return `https://www.reddit.com${permalink}`
	}
	if (url?.startsWith("http")) return url
	return null
}
