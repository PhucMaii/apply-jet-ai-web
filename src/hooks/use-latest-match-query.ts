import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/context/auth-context"
import {
	claimVisitorMatches,
	fetchLatestMatch,
} from "@/lib/resume-score/match-api"

export const LATEST_MATCH_QUERY_KEY = "latest-match"

/** A new account's user row can lag behind the session, so claims may retry. */
const CLAIM_RETRY_COUNT = 5

export function useLatestMatchQuery() {
	const { user } = useAuth()

	return useQuery({
		queryKey: [LATEST_MATCH_QUERY_KEY, user?.id],
		enabled: Boolean(user),
		retry: CLAIM_RETRY_COUNT,
		queryFn: async () => {
			await claimVisitorMatches()
			return fetchLatestMatch(user!.id)
		},
	})
}
