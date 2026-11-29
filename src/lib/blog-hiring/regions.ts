import { HIRING_REGION, type HiringCountry } from "@/lib/blog-hiring/types"

export const COUNTRY_LABEL: Record<HiringCountry, string> = {
	canada: "Canada",
	us: "United States",
}

/** Country as it reads mid-sentence: "jobs in the United States". */
export const COUNTRY_IN_SENTENCE: Record<HiringCountry, string> = {
	canada: "Canada",
	us: "the United States",
}

/** ApplyJet's audience is North American, with Canada first. */
export const COUNTRIES_CANADA_FIRST: readonly HiringCountry[] = [
	HIRING_REGION.canada,
	HIRING_REGION.us,
]
