import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/context/auth-context"
import { JOB_INTEREST_KIND } from "@/lib/job-interest"
import { supabase } from "@/lib/supabase"

export interface JobHistoryCounts {
	searches: number
	jobs: number
}

async function countRows(userId: string, isSearch: boolean): Promise<number> {
	const query = supabase
		.from("user_job_interests")
		.select("id", { count: "exact", head: true })
		.eq("user_id", userId)
	const { count, error } = await (isSearch
		? query.eq("kind", JOB_INTEREST_KIND.search)
		: query.neq("kind", JOB_INTEREST_KIND.search))

	if (error) {
		console.error("Something went wrong loading job history:", error)
		throw error
	}
	return count ?? 0
}

/** How much job activity is saved for the signed-in user, and how to clear it. */
export function useJobHistory() {
	const { user } = useAuth()
	const queryClient = useQueryClient()
	const userId = user?.id
	const queryKey = ["job-history", userId]

	const query = useQuery({
		queryKey,
		enabled: Boolean(userId),
		queryFn: async (): Promise<JobHistoryCounts> => {
			if (!userId) return { searches: 0, jobs: 0 }
			const [searches, jobs] = await Promise.all([
				countRows(userId, true),
				countRows(userId, false),
			])
			return { searches, jobs }
		},
	})

	async function clearHistory() {
		if (!userId) return
		const { error } = await supabase
			.from("user_job_interests")
			.delete()
			.eq("user_id", userId)
		if (error) {
			console.error("Something went wrong clearing job history:", error)
			throw error
		}
		await queryClient.invalidateQueries({ queryKey })
	}

	return { ...query, clearHistory }
}
