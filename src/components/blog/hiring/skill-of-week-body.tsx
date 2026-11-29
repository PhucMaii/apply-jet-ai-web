import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { SkillOfWeekDetails } from "@/components/blog/hiring/skill-of-week-details"
import { useHiringKeywordCountsQuery } from "@/hooks/use-hiring-insights"
import { TRACKED_SKILLS } from "@/lib/blog-hiring/config"
import { getWeekOverWeekWindows } from "@/lib/blog-hiring/editions"
import { HIRING_REGION, HIRING_SEGMENT, type KeywordCount } from "@/lib/blog-hiring/types"

const hasNoSkillMentions = (counts: readonly KeywordCount[]) =>
	(counts[0]?.postingCount ?? 0) === 0

export function SkillOfWeekBody() {
	const { thisWeek, lastWeek } = getWeekOverWeekWindows()
	const currentQuery = useHiringKeywordCountsQuery({
		field: "description",
		segment: HIRING_SEGMENT.entryLevel,
		region: HIRING_REGION.northAmerica,
		window: thisWeek,
		keywords: TRACKED_SKILLS,
	})
	const previousQuery = useHiringKeywordCountsQuery({
		field: "description",
		segment: HIRING_SEGMENT.entryLevel,
		region: HIRING_REGION.northAmerica,
		window: lastWeek,
		keywords: TRACKED_SKILLS,
	})

	return (
		<HiringQueryState
			query={currentQuery}
			isEmpty={hasNoSkillMentions}
			empty="Not enough entry-level postings last week to pick a skill. Check back next Monday."
		>
			{(current) => (
				<SkillOfWeekDetails current={current} previous={previousQuery.data} />
			)}
		</HiringQueryState>
	)
}
