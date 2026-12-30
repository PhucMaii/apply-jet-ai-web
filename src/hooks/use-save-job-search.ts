import { useEffect } from "react"
import {
	JOB_INTEREST_KIND,
	JOB_SEARCH_SAVE_DELAY_MS,
	recordJobInterest,
} from "@/lib/job-interest"

interface UseSaveJobSearchOptions {
	/** Only what the user chose. Leave empty for a filled-in default. */
	title: string
	location: string
	/** Signed in, and the results for this search are on screen. */
	isReady: boolean
}

/** Saves a search once the user has stayed on its results for a moment. */
export function useSaveJobSearch({
	title,
	location,
	isReady,
}: UseSaveJobSearchOptions) {
	useEffect(() => {
		if (!isReady || (!title && !location)) return
		const timer = setTimeout(() => {
			void recordJobInterest({
				kind: JOB_INTEREST_KIND.search,
				title,
				location,
			})
		}, JOB_SEARCH_SAVE_DELAY_MS)
		return () => clearTimeout(timer)
	}, [title, location, isReady])
}
