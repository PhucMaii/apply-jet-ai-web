import { useQuery } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase"
import type { JobFeedItem } from "@/types/database"

async function fetchJobById(jobId: number): Promise<JobFeedItem | null> {
	const { data, error } = await supabase
		.from("jobs")
		.select(
			`
			id,
			title,
			location,
			department,
			apply_url,
			ats,
			posted_at,
			first_seen_at,
			is_seed,
			is_active,
			company_id,
			description_html,
			clicks,
			companies ( id, name, slug )
		`,
		)
		.eq("id", jobId)
		.maybeSingle()

	if (error) {
		console.error("Something went wrong loading job by id:", error)
		throw new Error(error.message)
	}
	if (!data) return null

	const company = Array.isArray(data.companies)
		? data.companies[0] ?? null
		: data.companies

	return {
		id: data.id,
		title: data.title,
		location: data.location,
		department: data.department,
		apply_url: data.apply_url,
		ats: data.ats,
		posted_at: data.posted_at,
		first_seen_at: data.first_seen_at,
		is_seed: data.is_seed,
		is_active: data.is_active,
		company_id: data.company_id,
		description_html: data.description_html,
		clicks:
			typeof data.clicks === "number" && Number.isFinite(data.clicks)
				? data.clicks
				: 0,
		companies: company
			? {
					id: company.id,
					name: company.name,
					slug: company.slug,
				}
			: null,
	}
}

/** Loads a single job for deep links when it is not in the current feed. */
export function useJobById(jobId: number | null, enabled = true) {
	return useQuery({
		queryKey: ["job", jobId],
		queryFn: () => fetchJobById(jobId as number),
		enabled: enabled && jobId != null && Number.isFinite(jobId),
		staleTime: 60_000,
		refetchOnWindowFocus: false,
	})
}
