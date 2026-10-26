import { useQuery, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import {
	OUTREACH_QUERY_KEYS,
	OUTREACH_STALE_MS,
} from "@/lib/outreach-query-keys"

export interface RedditOutreachStats {
	postsFetched: number
	draftsCreated: number
	repliedCount: number
	pendingDrafts: number
	mentionCount: number
	careerRelatedCount: number
	totalReplies: number
}

const EMPTY_STATS: RedditOutreachStats = {
	postsFetched: 0,
	draftsCreated: 0,
	repliedCount: 0,
	pendingDrafts: 0,
	mentionCount: 0,
	careerRelatedCount: 0,
	totalReplies: 0,
}

async function fetchOutreachStats(): Promise<RedditOutreachStats> {
	const [postsResult, repliesResult] = await Promise.all([
		supabase.from("reddit_posts").select("*", { count: "exact", head: true }),
		supabase
			.from("reddit_reply")
			.select("status, mentioned_apply_jet, is_career_related"),
	])

	if (postsResult.error) {
		console.error(
			"Something went wrong loading outreach post count:",
			postsResult.error,
		)
		throw new Error(postsResult.error.message)
	}
	if (repliesResult.error) {
		console.error(
			"Something went wrong loading outreach replies:",
			repliesResult.error,
		)
		throw new Error(repliesResult.error.message)
	}

	const replies = repliesResult.data ?? []
	const draftsCreated = replies.length
	const repliedCount = replies.filter((row) => row.status === "replied").length
	const pendingDrafts = replies.filter((row) => row.status === "draft").length
	const mentionCount = replies.filter((row) => row.mentioned_apply_jet).length
	const careerRelatedCount = replies.filter(
		(row) => row.is_career_related,
	).length

	return {
		postsFetched: postsResult.count ?? 0,
		draftsCreated,
		repliedCount,
		pendingDrafts,
		mentionCount,
		careerRelatedCount,
		totalReplies: draftsCreated,
	}
}

export function useRedditOutreachStats(isEnabled = true) {
	const queryClient = useQueryClient()

	const query = useQuery({
		queryKey: OUTREACH_QUERY_KEYS.stats,
		queryFn: fetchOutreachStats,
		enabled: isEnabled,
		staleTime: OUTREACH_STALE_MS,
		gcTime: OUTREACH_STALE_MS * 2,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		placeholderData: (previous) => previous,
	})

	async function reload() {
		await queryClient.invalidateQueries({
			queryKey: OUTREACH_QUERY_KEYS.stats,
		})
	}

	return {
		stats: query.data ?? EMPTY_STATS,
		loading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		error: query.error instanceof Error ? query.error.message : null,
		reload,
	}
}
