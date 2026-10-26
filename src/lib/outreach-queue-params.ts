import { REDDIT_SORT, type RedditSort } from "@/lib/admin-reddit-copy"
import {
	REPLY_STATUS_FILTER,
	type ReplyStatusFilter,
} from "@/lib/outreach-dashboard"

export const QUEUE_PARAM = {
	query: "q",
	sort: "sort",
	subreddit: "sub",
	replyStatus: "status",
} as const

const SORT_VALUES = new Set<string>(Object.values(REDDIT_SORT))
const STATUS_VALUES = new Set<string>(Object.values(REPLY_STATUS_FILTER))

export interface OutreachQueueParams {
	query: string
	sort: RedditSort
	subreddit: string | null
	replyStatus: ReplyStatusFilter
}

export function readOutreachQueueParams(
	searchParams: URLSearchParams,
): OutreachQueueParams {
	const sortRaw = searchParams.get(QUEUE_PARAM.sort) ?? REDDIT_SORT.score
	const statusRaw =
		searchParams.get(QUEUE_PARAM.replyStatus) ?? REPLY_STATUS_FILTER.all

	return {
		query: searchParams.get(QUEUE_PARAM.query) ?? "",
		sort: SORT_VALUES.has(sortRaw)
			? (sortRaw as RedditSort)
			: REDDIT_SORT.score,
		subreddit: searchParams.get(QUEUE_PARAM.subreddit),
		replyStatus: STATUS_VALUES.has(statusRaw)
			? (statusRaw as ReplyStatusFilter)
			: REPLY_STATUS_FILTER.all,
	}
}

export function writeOutreachQueueParams(
	current: URLSearchParams,
	next: Partial<OutreachQueueParams>,
): URLSearchParams {
	const params = new URLSearchParams(current)

	if (next.query !== undefined) {
		const value = next.query.trim()
		if (value) params.set(QUEUE_PARAM.query, value)
		else params.delete(QUEUE_PARAM.query)
	}

	if (next.sort !== undefined) {
		if (next.sort === REDDIT_SORT.score) params.delete(QUEUE_PARAM.sort)
		else params.set(QUEUE_PARAM.sort, next.sort)
	}

	if (next.subreddit !== undefined) {
		if (next.subreddit) params.set(QUEUE_PARAM.subreddit, next.subreddit)
		else params.delete(QUEUE_PARAM.subreddit)
	}

	if (next.replyStatus !== undefined) {
		if (next.replyStatus === REPLY_STATUS_FILTER.all) {
			params.delete(QUEUE_PARAM.replyStatus)
		} else {
			params.set(QUEUE_PARAM.replyStatus, next.replyStatus)
		}
	}

	return params
}
