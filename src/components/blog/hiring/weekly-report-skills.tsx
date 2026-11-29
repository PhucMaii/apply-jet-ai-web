import { HiringBarList } from "@/components/blog/hiring/hiring-bar-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useHiringKeywordCountsQuery } from "@/hooks/use-hiring-insights"
import { TRACKED_SKILLS } from "@/lib/blog-hiring/config"
import { getWeekOverWeekWindows } from "@/lib/blog-hiring/editions"
import {
	formatCount,
	formatShare,
	getKeywordLabel,
	getShare,
} from "@/lib/blog-hiring/format"
import { HIRING_REGION, HIRING_SEGMENT, type KeywordCount } from "@/lib/blog-hiring/types"

const TOP_SKILL_LIMIT = 10

const hasNoSkillMentions = (counts: readonly KeywordCount[]) =>
	counts.every((count) => count.postingCount === 0)

export function WeeklyReportSkills() {
	const { thisWeek } = getWeekOverWeekWindows()
	const skillsQuery = useHiringKeywordCountsQuery({
		field: "description",
		segment: HIRING_SEGMENT.all,
		region: HIRING_REGION.northAmerica,
		window: thisWeek,
		keywords: TRACKED_SKILLS,
	})

	return (
		<HiringSection
			title="Most common skills"
			description={
				skillsQuery.data?.[0]
					? `Share of the ${formatCount(skillsQuery.data[0].sampleSize)} newest postings last week that name each skill.`
					: "Share of last week's newest postings that name each skill."
			}
		>
			<HiringQueryState
				query={skillsQuery}
				isEmpty={hasNoSkillMentions}
				empty="No skill data for last week."
			>
				{(counts) => (
					<HiringBarList
						label="Most-requested skills"
						items={counts.slice(0, TOP_SKILL_LIMIT).map((count) => {
							const share = getShare(count.postingCount, count.sampleSize)
							return {
								label: getKeywordLabel(count.keyword),
								value: share,
								valueLabel: formatShare(share),
							}
						})}
					/>
				)}
			</HiringQueryState>
		</HiringSection>
	)
}
