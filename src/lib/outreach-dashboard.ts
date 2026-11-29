/** Standalone Reddit outreach dashboard — separate from ApplyJet product chrome. */

import { ROUTES } from "@/lib/constants"

export const OUTREACH = {
	productName: "Outreach",
	workspaceName: "Reddit desk",
	navLabel: "Primary",
} as const

export const OUTREACH_NAV = {
	overview: "overview",
	queue: "queue",
	content: "content",
} as const

export type OutreachNavKey = (typeof OUTREACH_NAV)[keyof typeof OUTREACH_NAV]

export const OUTREACH_NAV_HREF = {
	[OUTREACH_NAV.overview]: ROUTES.adminRedditPosts,
	[OUTREACH_NAV.queue]: ROUTES.adminRedditQueue,
	[OUTREACH_NAV.content]: ROUTES.adminRedditContent,
} as const

export const REPLY_STATUS_FILTER = {
	all: "all",
	draft: "draft",
	replied: "replied",
	none: "none",
} as const

export type ReplyStatusFilter =
	(typeof REPLY_STATUS_FILTER)[keyof typeof REPLY_STATUS_FILTER]

export const REPLY_STATUS_FILTER_OPTIONS = [
	{ value: REPLY_STATUS_FILTER.all, label: "All posts" },
	{ value: REPLY_STATUS_FILTER.draft, label: "Draft replies" },
	{ value: REPLY_STATUS_FILTER.replied, label: "Replied" },
	{ value: REPLY_STATUS_FILTER.none, label: "No draft yet" },
] as const

export const OUTREACH_COPY = {
	productName: OUTREACH.productName,
	workspace: OUTREACH.workspaceName,
	pageTitle: "Reddit desk",
	pageSubtitle: "Fetch threads, draft helpful replies, and track what you posted.",
	queueTitle: "Queue",
	queueSubtitle: "Browse threads and draft replies for outreach.",
	fetchPosts: "Fetch posts",
	fetching: "Fetching…",
	reload: "Refresh",
	overview: "Overview",
	queue: "Queue",
	content: "Content",
	contentTitle: "Reddit content",
	contentSubtitle:
		"Paste-ready Mon / Wed / Fri / Sun posts. Regenerates each week.",
	contentGenerate: "Generate this week",
	contentRegenerate: "Regenerate unposted",
	contentGenerating: "Writing…",
	contentEmpty: "No plan for this week yet",
	contentEmptyHint:
		"Generate four paste-ready posts from hiring data and story lessons.",
	contentCopyTitle: "Copy title",
	contentCopyBody: "Copy body",
	contentCopied: "Copied",
	contentMarkPosted: "Mark posted",
	contentSave: "Save edits",
	contentSaved: "Saved",
	contentPermalink: "Permalink (optional)",
	contentRulesNote:
		"Wed/Fri: no links, no ApplyJet. Sunday: promo on r/ApplyJetAI only. Quality over volume.",
	statsPosts: "Posts fetched",
	statsDrafts: "Drafts created",
	statsReplied: "Marked replied",
	statsPending: "Waiting to post",
	statsMentionRate: "Mention rate",
	statsCareerShare: "Career-related drafts",
	compositionTitle: "Reply status",
	compositionDraft: "Draft",
	compositionReplied: "Replied",
	compositionEmpty: "No replies yet",
	searchPlaceholder: "Search posts…",
	allSubs: "All communities",
	replyStatusLabel: "Reply status",
	emptyTitle: "No posts in the queue",
	emptyDescription: "Fetch Reddit posts to start drafting outreach replies.",
	noMatches: "No posts match these filters",
	openReddit: "Open",
	draftAction: "Draft",
	hideDraft: "Close",
	score: "Score",
	comments: "Comments",
	subreddit: "Subreddit",
	author: "Author",
	posted: "Posted",
	status: "Status",
	statusDraft: "Draft",
	statusReplied: "Replied",
	statusNone: "No draft",
	category: "Category",
	skipReply: "Skip reply",
	draftWorkspace: "Writing",
	generate: "Generate draft",
	regenerate: "Regenerate",
	generating: "Writing…",
	copy: "Copy",
	copied: "Copied · marked replied",
	clear: "Clear",
	saveHint: "Drafts auto-save. Copy marks the reply as posted.",
	allowMention: "Allow product mention",
	why: "Why",
	loading: "Loading…",
	fetchOk: "Posts updated",
	fetchFail: "Could not fetch posts",
	draftSaved: "Draft saved",
	generateFail: "Could not generate draft",
	markRepliedFail: "Copied, but status update failed",
	jumpTitle: "Jump into the queue",
	jumpCta: "Open queue",
	jumpMeta: (pending: number, posts: number) =>
		`${pending.toLocaleString()} drafts waiting · ${posts.toLocaleString()} posts fetched`,
	shownCount: (count: number) => `${count.toLocaleString()} shown`,
} as const
