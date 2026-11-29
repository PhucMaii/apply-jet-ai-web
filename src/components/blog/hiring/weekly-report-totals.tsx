import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { HiringStatTile } from "@/components/blog/hiring/hiring-stat-tile"
import { useHiringSegmentCountsQuery } from "@/hooks/use-hiring-insights"
import { getWeekOverWeekWindows } from "@/lib/blog-hiring/editions"
import { formatCount, formatShare, getShare } from "@/lib/blog-hiring/format"
import { HIRING_REGION } from "@/lib/blog-hiring/types"

function formatWeekChange(current: number, previous: number): string {
	if (previous <= 0) return "No data for the week before"
	const change = (current - previous) / previous
	const direction = change >= 0 ? "up" : "down"
	return `${direction} ${formatShare(Math.abs(change))} vs the week before`
}

export function WeeklyReportTotals() {
	const { thisWeek, lastWeek } = getWeekOverWeekWindows()
	const thisWeekQuery = useHiringSegmentCountsQuery({
		region: HIRING_REGION.northAmerica,
		window: thisWeek,
	})
	const lastWeekQuery = useHiringSegmentCountsQuery({
		region: HIRING_REGION.northAmerica,
		window: lastWeek,
	})

	return (
		<HiringSection
			title="The week in numbers"
			description="New postings in Canada and the United States over the last full week."
		>
			<HiringQueryState query={thisWeekQuery}>
				{(counts) => (
					<div className="grid gap-4 sm:grid-cols-3">
						<HiringStatTile
							label="New postings"
							value={formatCount(counts.all)}
							detail={
								lastWeekQuery.data === undefined
									? undefined
									: formatWeekChange(counts.all, lastWeekQuery.data.all)
							}
						/>
						<HiringStatTile
							label="Entry-level share"
							value={formatShare(getShare(counts.entryLevel, counts.all))}
							detail="Junior, new-grad and internship titles"
						/>
						<HiringStatTile
							label="Remote share"
							value={formatShare(getShare(counts.remote, counts.all))}
							detail="Location or title says remote"
						/>
					</div>
				)}
			</HiringQueryState>
		</HiringSection>
	)
}
