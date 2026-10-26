import { useQuery, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import {
	OUTREACH_QUERY_KEYS,
	OUTREACH_STALE_MS,
} from "@/lib/outreach-query-keys"

export type RedditReplyStatus = "draft" | "replied"

/** Latest reply status per Reddit post_id. */
export type ReplyStatusMap = Record<string, RedditReplyStatus>

async function fetchReplyStatusMap(): Promise<ReplyStatusMap> {
	const { data, error } = await supabase
		.from("reddit_reply")
		.select("post_id, status, created_at")
		.order("created_at", { ascending: false })

	if (error) {
		console.error("Something went wrong loading reply statuses:", error)
		throw new Error(error.message)
	}

	const next: ReplyStatusMap = {}
	for (const row of data ?? []) {
		if (!next[row.post_id]) {
			next[row.post_id] = row.status as RedditReplyStatus
		}
	}
	return next
}

export function useRedditReplyStatuses(isEnabled = true) {
	const queryClient = useQueryClient()

	const query = useQuery({
		queryKey: OUTREACH_QUERY_KEYS.replyStatuses,
		queryFn: fetchReplyStatusMap,
		enabled: isEnabled,
		staleTime: OUTREACH_STALE_MS,
		gcTime: OUTREACH_STALE_MS * 2,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		placeholderData: (previous) => previous,
	})

	function setLocalStatus(postId: string, status: RedditReplyStatus) {
		queryClient.setQueryData<ReplyStatusMap>(
			OUTREACH_QUERY_KEYS.replyStatuses,
			(previous) => ({
				...(previous ?? {}),
				[postId]: status,
			}),
		)
	}

	async function reload() {
		await queryClient.invalidateQueries({
			queryKey: OUTREACH_QUERY_KEYS.replyStatuses,
		})
	}

	return {
		statusByPostId: query.data ?? {},
		loading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		reload,
		setLocalStatus,
	}
}
