import { useQuery } from "@tanstack/react-query"
import { mapSearchRow } from "@/hooks/use-jobs-feed"
import { supabase } from "@/lib/supabase"
import type { JobFeedItem } from "@/types/database"

async function fetchJobById(jobId: number): Promise<JobFeedItem | null> {
	const { data, error } = await supabase.rpc("get_job_listing", {
		p_job_id: jobId,
	})

	if (error) {
		console.error("Something went wrong loading job by id:", error)
		throw new Error(error.message)
	}

	const row = data?.[0]
	return row ? mapSearchRow(row) : null
}

/**
 * Loads a single job for links that are not in the current feed. Works signed
 * out. Closed jobs come back with `is_active: false` and no description.
 */
export function useJobById(jobId: number | null, enabled = true) {
	return useQuery({
		queryKey: ["job", jobId],
		queryFn: () => fetchJobById(jobId as number),
		enabled: enabled && jobId != null && Number.isFinite(jobId),
		staleTime: 60_000,
		retry: 1,
		refetchOnWindowFocus: false,
	})
}
