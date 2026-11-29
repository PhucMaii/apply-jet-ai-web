import { HiringJobList } from "@/components/blog/hiring/hiring-job-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useHiringJobsQuery } from "@/hooks/use-hiring-insights"
import { DAYS_PER_WEEK, getRollingWindow } from "@/lib/blog-hiring/editions"
import { getKeywordLabel } from "@/lib/blog-hiring/format"
import { HIRING_REGION, HIRING_SEGMENT, type HiringJob } from "@/lib/blog-hiring/types"

const SKILL_JOB_LIMIT = 5

const isEmptyJobList = (jobs: readonly HiringJob[]) => jobs.length === 0

interface SkillOfWeekJobsProps {
	keyword: string
}

export function SkillOfWeekJobs({ keyword }: SkillOfWeekJobsProps) {
	const skill = getKeywordLabel(keyword)
	const jobsQuery = useHiringJobsQuery({
		segment: HIRING_SEGMENT.entryLevel,
		region: HIRING_REGION.northAmerica,
		window: getRollingWindow(DAYS_PER_WEEK),
		keyword,
		limit: SKILL_JOB_LIMIT,
	})

	return (
		<HiringSection
			title={`Open entry-level roles asking for ${skill}`}
			description="Posted in the last 7 days, newest first."
		>
			<HiringQueryState
				query={jobsQuery}
				isEmpty={isEmptyJobList}
				empty={`No open entry-level roles mention ${skill} right now.`}
			>
				{(jobs) => <HiringJobList jobs={jobs} />}
			</HiringQueryState>
		</HiringSection>
	)
}
