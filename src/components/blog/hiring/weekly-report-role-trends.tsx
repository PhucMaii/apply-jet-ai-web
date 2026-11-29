import { HiringBarList } from "@/components/blog/hiring/hiring-bar-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useHiringKeywordCountsQuery } from "@/hooks/use-hiring-insights"
import { ROLE_FAMILIES } from "@/lib/blog-hiring/config"
import { getWeekOverWeekWindows } from "@/lib/blog-hiring/editions"
import {
	formatShare,
	formatShareChange,
	getShare,
} from "@/lib/blog-hiring/format"
import { HIRING_REGION, HIRING_SEGMENT, type KeywordCount } from "@/lib/blog-hiring/types"

const ROLE_KEYWORDS = ROLE_FAMILIES.map((family) => family.keywords)

interface RoleTrend {
	label: string
	share: number
	previousShare: number
}

function getShareByKeyword(counts: readonly KeywordCount[]): Map<string, number> {
	return new Map(
		counts.map((count) => [
			count.keyword,
			getShare(count.postingCount, count.sampleSize),
		]),
	)
}

function getRoleTrends(
	current: readonly KeywordCount[],
	previous: readonly KeywordCount[],
): RoleTrend[] {
	const currentShares = getShareByKeyword(current)
	const previousShares = getShareByKeyword(previous)
	return ROLE_FAMILIES.map((family) => ({
		label: family.label,
		share: currentShares.get(family.keywords) ?? 0,
		previousShare: previousShares.get(family.keywords) ?? 0,
	})).sort((a, b) => b.share - a.share)
}

function describeBiggestMoves(trends: readonly RoleTrend[]): string {
	const byChange = [...trends].sort(
		(a, b) => b.share - b.previousShare - (a.share - a.previousShare),
	)
	const riser = byChange[0]
	const faller = byChange[byChange.length - 1]
	return `Biggest gain: ${riser.label} (${formatShareChange(riser.share, riser.previousShare)}). Biggest drop: ${faller.label} (${formatShareChange(faller.share, faller.previousShare)}).`
}

export function WeeklyReportRoleTrends() {
	const { thisWeek, lastWeek } = getWeekOverWeekWindows()
	const currentQuery = useHiringKeywordCountsQuery({
		field: "title",
		segment: HIRING_SEGMENT.all,
		region: HIRING_REGION.northAmerica,
		window: thisWeek,
		keywords: ROLE_KEYWORDS,
	})
	const previousQuery = useHiringKeywordCountsQuery({
		field: "title",
		segment: HIRING_SEGMENT.all,
		region: HIRING_REGION.northAmerica,
		window: lastWeek,
		keywords: ROLE_KEYWORDS,
	})

	return (
		<HiringSection
			title="Roles up or down"
			description="Share of new postings by job title, with the change in percentage points from the week before."
		>
			<HiringQueryState query={currentQuery}>
				{(current) => {
					const trends = getRoleTrends(current, previousQuery.data ?? [])
					return (
						<>
							{previousQuery.data ? (
								<p className="mb-4 text-sm font-medium text-landing-ink">
									{describeBiggestMoves(trends)}
								</p>
							) : null}
							<HiringBarList
								label="Share of new postings by role family"
								items={trends.map((trend) => ({
									label: trend.label,
									value: trend.share,
									valueLabel: formatShare(trend.share),
									detail: previousQuery.data
										? formatShareChange(trend.share, trend.previousShare)
										: undefined,
								}))}
							/>
						</>
					)
				}}
			</HiringQueryState>
		</HiringSection>
	)
}
