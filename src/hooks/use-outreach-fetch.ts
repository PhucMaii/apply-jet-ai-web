import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { EDGE_FUNCTIONS } from "@/lib/constants"
import { invokeEdgeFunction } from "@/lib/edge-function"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import { OUTREACH_QUERY_KEYS } from "@/lib/outreach-query-keys"

interface FetchRedditPostsResponse {
	ok?: boolean
	fetched?: number
	saved?: number
	skipped?: number
	error?: string
}

/** Shared Fetch posts action — invalidates cached outreach queries on success. */
export function useOutreachFetch() {
	const queryClient = useQueryClient()
	const [isFetching, setIsFetching] = useState(false)

	async function fetchPosts() {
		setIsFetching(true)
		try {
			const result = await invokeEdgeFunction<FetchRedditPostsResponse>(
				EDGE_FUNCTIONS.fetchRedditPosts,
			)

			if (!result.ok) {
				toast.error(`${OUTREACH_COPY.fetchFail}: ${result.message}`)
				return
			}

			const payload = result.data
			if (payload?.error) {
				toast.error(`${OUTREACH_COPY.fetchFail}: ${payload.error}`)
				return
			}

			const saved = payload?.saved ?? 0
			const fetched = payload?.fetched ?? saved
			toast.success(
				`${OUTREACH_COPY.fetchOk}: ${saved} saved (${fetched} fetched)`,
			)

			await queryClient.invalidateQueries({
				queryKey: OUTREACH_QUERY_KEYS.all,
			})
		} catch (error) {
			console.error("Something went wrong fetching Reddit posts:", error)
			toast.error(OUTREACH_COPY.fetchFail)
		} finally {
			setIsFetching(false)
		}
	}

	async function refreshAll() {
		await queryClient.invalidateQueries({
			queryKey: OUTREACH_QUERY_KEYS.all,
		})
	}

	return { isFetching, fetchPosts, refreshAll }
}
