import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
	fetchMarketingWeek,
	generateMarketingWeek,
	getMarketingWeekStart,
	type RedditMarketingPostRow,
	type RedditMarketingWeekRow,
} from "@/lib/reddit-marketing"
import { OUTREACH_QUERY_KEYS, OUTREACH_STALE_MS } from "@/lib/outreach-query-keys"

export function marketingWeekQueryKey(weekStart: string) {
	return [...OUTREACH_QUERY_KEYS.all, "marketing-week", weekStart] as const
}

export function useRedditMarketingWeek(weekStart = getMarketingWeekStart()) {
	const queryClient = useQueryClient()

	const query = useQuery({
		queryKey: marketingWeekQueryKey(weekStart),
		queryFn: () => fetchMarketingWeek(weekStart),
		staleTime: OUTREACH_STALE_MS,
		gcTime: OUTREACH_STALE_MS * 2,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	})

	async function ensureGenerated(force = false) {
		const result = await generateMarketingWeek({ weekStart, force })
		queryClient.setQueryData(marketingWeekQueryKey(weekStart), {
			week: result.week as RedditMarketingWeekRow,
			posts: result.posts,
		})
		return result
	}

	function setLocalPost(next: RedditMarketingPostRow) {
		queryClient.setQueryData(
			marketingWeekQueryKey(weekStart),
			(
				previous:
					| {
							week: RedditMarketingWeekRow | null
							posts: RedditMarketingPostRow[]
					  }
					| undefined,
			) => {
				if (!previous) return previous
				return {
					...previous,
					posts: previous.posts.map((post) =>
						post.id === next.id ? next : post,
					),
				}
			},
		)
	}

	return {
		weekStart,
		week: query.data?.week ?? null,
		posts: query.data?.posts ?? [],
		loading: query.isLoading,
		error: query.error instanceof Error ? query.error.message : null,
		reload: () =>
			queryClient.invalidateQueries({
				queryKey: marketingWeekQueryKey(weekStart),
			}),
		ensureGenerated,
		setLocalPost,
	}
}
