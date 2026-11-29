import { RecentJobsCountrySection } from "@/components/blog/hiring/recent-jobs-country-section"
import type { RecentJobsConfig } from "@/lib/blog-hiring/pages"
import { COUNTRIES_CANADA_FIRST } from "@/lib/blog-hiring/regions"

interface RecentJobsBodyProps {
	config: RecentJobsConfig
}

export function RecentJobsBody({ config }: RecentJobsBodyProps) {
	return (
		<>
			{COUNTRIES_CANADA_FIRST.map((country) => (
				<RecentJobsCountrySection
					key={country}
					config={config}
					country={country}
				/>
			))}
		</>
	)
}
