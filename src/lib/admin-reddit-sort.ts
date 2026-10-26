import {
	REDDIT_SORT,
	type RedditSort,
} from "@/lib/admin-reddit-copy"
import type { ReplyStatusMap } from "@/hooks/use-reddit-reply-statuses"
import type { RedditPostRow } from "@/hooks/use-reddit-posts"
import {
	REPLY_STATUS_FILTER,
	type ReplyStatusFilter,
} from "@/lib/outreach-dashboard"

function createdAtMs(post: RedditPostRow) {
	if (post.created_at) {
		const parsed = Date.parse(post.created_at)
		if (!Number.isNaN(parsed)) return parsed
	}
	if (typeof post.created_utc === "number") {
		return post.created_utc * 1000
	}
	return 0
}

export function sortRedditPosts(
	posts: RedditPostRow[],
	sort: RedditSort,
): RedditPostRow[] {
	const next = [...posts]

	switch (sort) {
		case REDDIT_SORT.score:
			return next.sort((a, b) => b.score - a.score)
		case REDDIT_SORT.comments:
			return next.sort((a, b) => b.num_comments - a.num_comments)
		case REDDIT_SORT.subreddit:
			return next.sort((a, b) => {
				const bySub = a.subreddit.localeCompare(b.subreddit)
				if (bySub !== 0) return bySub
				return b.score - a.score
			})
		case REDDIT_SORT.time:
		default:
			return next.sort((a, b) => createdAtMs(b) - createdAtMs(a))
	}
}

function matchesReplyStatusFilter(
	postId: string,
	filter: ReplyStatusFilter,
	statusByPostId: ReplyStatusMap,
): boolean {
	const status = statusByPostId[postId] ?? null

	switch (filter) {
		case REPLY_STATUS_FILTER.draft:
			return status === "draft"
		case REPLY_STATUS_FILTER.replied:
			return status === "replied"
		case REPLY_STATUS_FILTER.none:
			return status === null
		case REPLY_STATUS_FILTER.all:
		default:
			return true
	}
}

export function filterRedditPosts(
	posts: RedditPostRow[],
	options: {
		query: string
		subreddit: string | null
		replyStatus?: ReplyStatusFilter
		statusByPostId?: ReplyStatusMap
	},
): RedditPostRow[] {
	const normalizedQuery = options.query.trim().toLowerCase()
	const replyStatus = options.replyStatus ?? REPLY_STATUS_FILTER.all
	const statusByPostId = options.statusByPostId ?? {}

	return posts.filter((post) => {
		if (options.subreddit && post.subreddit !== options.subreddit) {
			return false
		}

		if (
			!matchesReplyStatusFilter(post.post_id, replyStatus, statusByPostId)
		) {
			return false
		}

		if (!normalizedQuery) return true

		const haystack = [
			post.title,
			post.selftext ?? "",
			post.author ?? "",
			post.subreddit,
		]
			.join(" ")
			.toLowerCase()

		return haystack.includes(normalizedQuery)
	})
}

export function uniqueSubreddits(posts: RedditPostRow[]): string[] {
	return [...new Set(posts.map((post) => post.subreddit))].sort((a, b) =>
		a.localeCompare(b),
	)
}
