import { HiringCompanyList } from "@/components/blog/hiring/hiring-company-list"
import { HiringQueryState } from "@/components/blog/hiring/hiring-query-state"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { useTopHiringCompaniesQuery } from "@/hooks/use-hiring-insights"
import {
	DAYS_PER_WEEK,
	getEditionStart,
	getWindowBefore,
} from "@/lib/blog-hiring/editions"
import { COUNTRY_IN_SENTENCE } from "@/lib/blog-hiring/regions"
import {
	HIRING_SEGMENT,
	type HiringCompany,
	type HiringCountry,
} from "@/lib/blog-hiring/types"

const TOP_COMPANY_LIMIT = 10

const isEmptyCompanyList = (companies: readonly HiringCompany[]) =>
	companies.length === 0

interface NewGradCompaniesSectionProps {
	country: HiringCountry
}

export function NewGradCompaniesSection({
	country,
}: NewGradCompaniesSectionProps) {
	const countryLabel = COUNTRY_IN_SENTENCE[country]
	const companiesQuery = useTopHiringCompaniesQuery({
		segment: HIRING_SEGMENT.entryLevel,
		region: country,
		window: getWindowBefore({ end: getEditionStart("weekly"), days: DAYS_PER_WEEK }),
		limit: TOP_COMPANY_LIMIT,
	})

	return (
		<HiringSection
			title={`Top companies hiring new grads in ${countryLabel}`}
			description="Ranked by new entry-level, new-grad and internship postings over the last full week."
		>
			<HiringQueryState
				query={companiesQuery}
				isEmpty={isEmptyCompanyList}
				empty={`No entry-level postings in ${countryLabel} were recorded last week. Check back next Monday.`}
			>
				{(companies) => <HiringCompanyList companies={companies} />}
			</HiringQueryState>
		</HiringSection>
	)
}
