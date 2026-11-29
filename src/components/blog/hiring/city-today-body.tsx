import { Link } from "react-router-dom"
import { HiringCityNav } from "@/components/blog/hiring/hiring-city-nav"
import { HiringJobList } from "@/components/blog/hiring/hiring-job-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useHiringJobsQuery } from "@/hooks/use-hiring-insights"
import { DAYS_PER_WEEK, getRollingWindow } from "@/lib/blog-hiring/editions"
import { HIRING_PAGE_SLUG } from "@/lib/blog-hiring/pages"
import {
	HIRING_REGION,
	HIRING_SEGMENT,
	type HiringCity,
	type HiringJob,
} from "@/lib/blog-hiring/types"
import { blogHiringPath } from "@/lib/constants"

const CITY_TODAY_LIMIT = 5
const CITY_WEEK_LIMIT = 10
const LAST_DAY = 1

interface CityTodayBodyProps {
	city: HiringCity
}

const isEmptyJobList = (jobs: readonly HiringJob[]) => jobs.length === 0

export function CityTodayBody({ city }: CityTodayBodyProps) {
	const todayQuery = useHiringJobsQuery({
		segment: HIRING_SEGMENT.entryLevel,
		region: HIRING_REGION.any,
		window: getRollingWindow(LAST_DAY),
		location: city.locationKeyword,
		limit: CITY_TODAY_LIMIT,
	})
	const weekQuery = useHiringJobsQuery({
		segment: HIRING_SEGMENT.all,
		region: HIRING_REGION.any,
		window: getRollingWindow(DAYS_PER_WEEK),
		location: city.locationKeyword,
		limit: CITY_WEEK_LIMIT,
	})

	return (
		<>
			<HiringSection
				title={`New entry-level jobs in ${city.name}`}
				description="Posted in the last 24 hours, newest first."
			>
				<HiringQueryState
					query={todayQuery}
					isEmpty={isEmptyJobList}
					empty={
						<>
							No new entry-level postings in {city.name} in the last 24 hours.
							See the rest of the week below, or browse{" "}
							<Link
								to={blogHiringPath(HIRING_PAGE_SLUG.entryLevel)}
								className="font-semibold text-landing-primary underline-offset-4 hover:underline"
							>
								this week's entry-level jobs
							</Link>
							.
						</>
					}
				>
					{(jobs) => <HiringJobList jobs={jobs} />}
				</HiringQueryState>
			</HiringSection>
			<HiringSection
				title={`All new jobs in ${city.name} this week`}
				description="Every level, posted in the last 7 days, newest first."
			>
				<HiringQueryState
					query={weekQuery}
					isEmpty={isEmptyJobList}
					empty={`No new postings in ${city.name} in the last 7 days.`}
				>
					{(jobs) => <HiringJobList jobs={jobs} />}
				</HiringQueryState>
			</HiringSection>
			<HiringSection title="Pick another city">
				<HiringCityNav activeCitySlug={city.slug} />
			</HiringSection>
		</>
	)
}
