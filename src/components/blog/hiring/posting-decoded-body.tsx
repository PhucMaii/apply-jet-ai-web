import { DecodedPostingDetails } from "@/components/blog/hiring/decoded-posting-details"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { useHiringJobsQuery } from "@/hooks/use-hiring-insights"
import {
	getEditionNumber,
	getEditionStart,
	getWindowBefore,
} from "@/lib/blog-hiring/editions"
import { hasJobDescription } from "@/lib/jobs-display"
import { HIRING_REGION, HIRING_SEGMENT, type HiringJob } from "@/lib/blog-hiring/types"

const CANDIDATE_LIMIT = 10
const CANDIDATE_WINDOW_DAYS = 3

function pickEditionPosting(
	jobs: readonly HiringJob[],
	editionNumber: number,
): HiringJob | undefined {
	const withDescriptions = jobs.filter((job) =>
		hasJobDescription(job.descriptionHtml),
	)
	return withDescriptions[editionNumber % Math.max(withDescriptions.length, 1)]
}

export function PostingDecodedBody() {
	const editionStart = getEditionStart("threePerWeek")
	const editionNumber = getEditionNumber(editionStart)
	const candidatesQuery = useHiringJobsQuery({
		segment: HIRING_SEGMENT.entryLevel,
		region: HIRING_REGION.northAmerica,
		window: getWindowBefore({ end: editionStart, days: CANDIDATE_WINDOW_DAYS }),
		limit: CANDIDATE_LIMIT,
	})

	return (
		<HiringQueryState
			query={candidatesQuery}
			isEmpty={(jobs) => !pickEditionPosting(jobs, editionNumber)}
			empty="No fresh entry-level posting with a full description this edition. The next one lands soon."
		>
			{(jobs) => {
				const posting = pickEditionPosting(jobs, editionNumber)
				return posting ? <DecodedPostingDetails job={posting} /> : null
			}}
		</HiringQueryState>
	)
}
