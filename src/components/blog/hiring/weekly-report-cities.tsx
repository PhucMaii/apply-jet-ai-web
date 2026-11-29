import { HiringBarList } from "@/components/blog/hiring/hiring-bar-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useTopHiringLocationsQuery } from "@/hooks/use-hiring-insights"
import { getWeekOverWeekWindows } from "@/lib/blog-hiring/editions"
import { formatCount } from "@/lib/blog-hiring/format"
import { COUNTRY_IN_SENTENCE } from "@/lib/blog-hiring/regions"
import {
	HIRING_SEGMENT,
	type HiringCountry,
	type LocationCount,
} from "@/lib/blog-hiring/types"

const TOP_CITY_LIMIT = 10

const isEmptyLocationList = (locations: readonly LocationCount[]) =>
	locations.length === 0

interface WeeklyReportCitiesProps {
	country: HiringCountry
}

export function WeeklyReportCities({ country }: WeeklyReportCitiesProps) {
	const countryLabel = COUNTRY_IN_SENTENCE[country]
	const { thisWeek } = getWeekOverWeekWindows()
	const locationsQuery = useTopHiringLocationsQuery({
		segment: HIRING_SEGMENT.all,
		region: country,
		window: thisWeek,
		limit: TOP_CITY_LIMIT,
	})

	return (
		<HiringSection
			title={`Top hiring cities in ${countryLabel}`}
			description="Where last week's new on-site and hybrid postings were based. Remote roles are counted separately."
		>
			<HiringQueryState
				query={locationsQuery}
				isEmpty={isEmptyLocationList}
				empty={`No location data for ${countryLabel} last week.`}
			>
				{(locations) => (
					<HiringBarList
						label={`New postings by city in ${countryLabel}`}
						items={locations.map((location) => ({
							label: location.location,
							value: location.postingCount,
							valueLabel: formatCount(location.postingCount),
						}))}
					/>
				)}
			</HiringQueryState>
		</HiringSection>
	)
}
