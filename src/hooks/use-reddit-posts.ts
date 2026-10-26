import { useQuery, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import {
	OUTREACH_QUERY_KEYS,
	OUTREACH_STALE_MS,
} from "@/lib/outreach-query-keys"
import type { Tables } from "@/types/database"

export type RedditPostRow = Tables<"reddit_posts">

async function fetchRedditPosts(): Promise<RedditPostRow[]> {
	const { data, error } = await supabase
		.from("reddit_posts")
		.select("*")
		.order("created_at", { ascending: false })

	if (error) {
		console.error("Something went wrong loading Reddit posts:", error)
		throw new Error(error.message)
	}

	return data ?? []
}

export function useRedditPosts(isEnabled = true) {
	const queryClient = useQueryClient()

	const query = useQuery({
		queryKey: OUTREACH_QUERY_KEYS.posts,
		queryFn: fetchRedditPosts,
		enabled: isEnabled,
		staleTime: OUTREACH_STALE_MS,
		gcTime: OUTREACH_STALE_MS * 2,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		placeholderData: (previous) => previous,
	})

	async function reload() {
		await queryClient.invalidateQueries({
			queryKey: OUTREACH_QUERY_KEYS.posts,
		})
	}

	return {
		rows: query.data ?? [],
		loadError: query.error instanceof Error ? query.error.message : null,
		loading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		reload,
	}
}
