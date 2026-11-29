import { HiringJobList } from "@/components/blog/hiring/hiring-job-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useHiringJobsQuery } from "@/hooks/use-hiring-insights"
import { getRollingWindow } from "@/lib/blog-hiring/editions"
import type { RecentJobsConfig } from "@/lib/blog-hiring/pages"
import { COUNTRY_IN_SENTENCE } from "@/lib/blog-hiring/regions"
import type { HiringCountry, HiringJob } from "@/lib/blog-hiring/types"

interface RecentJobsCountrySectionProps {
	config: RecentJobsConfig
	country: HiringCountry
}

const isEmptyJobList = (jobs: readonly HiringJob[]) => jobs.length === 0

export function RecentJobsCountrySection({
	config,
	country,
}: RecentJobsCountrySectionProps) {
	const countryLabel = COUNTRY_IN_SENTENCE[country]
	const jobsQuery = useHiringJobsQuery({
		segment: config.segment,
		region: country,
		window: getRollingWindow(config.days),
		companySlugs: config.companySlugs,
		titleKeyword: config.titleKeyword,
		limit: config.limit,
	})

	return (
		<HiringSection
			title={`Newest in ${countryLabel}`}
			description={`Posted in the last ${config.days} days, newest first.`}
		>
			<HiringQueryState
				query={jobsQuery}
				isEmpty={isEmptyJobList}
				empty={`No matching postings in ${countryLabel} in the last ${config.days} days. Check back tomorrow—this list refreshes daily.`}
			>
				{(jobs) => <HiringJobList jobs={jobs} />}
			</HiringQueryState>
		</HiringSection>
	)
}
