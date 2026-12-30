import { supabase } from "@/lib/supabase"

export const JOB_INTEREST_KIND = {
	search: "search",
	open: "open",
	apply: "apply",
} as const

/** How long a search stays on screen before it counts as an interest. */
export const JOB_SEARCH_SAVE_DELAY_MS = 2_000

type JobInterest =
	| {
			kind: typeof JOB_INTEREST_KIND.search
			title: string
			location: string
	  }
	| {
			kind: typeof JOB_INTEREST_KIND.open | typeof JOB_INTEREST_KIND.apply
			jobId: number
	  }

/**
 * Saves what a signed-in user searched for or clicked, in the background.
 * Never throws and never blocks the page. Repeats on the same day are ignored
 * by the database.
 */
export async function recordJobInterest(interest: JobInterest): Promise<void> {
	try {
		const { error } = await supabase.rpc(
			"record_job_interest",
			interest.kind === JOB_INTEREST_KIND.search
				? {
						p_kind: interest.kind,
						p_title: interest.title,
						p_location: interest.location,
					}
				: { p_kind: interest.kind, p_job_id: interest.jobId },
		)
		if (error) {
			console.error("Something went wrong saving job activity:", error)
		}
	} catch (error) {
		console.error("Something went wrong saving job activity:", error)
	}
}
