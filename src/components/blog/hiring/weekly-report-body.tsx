import { WeeklyReportCities } from "@/components/blog/hiring/weekly-report-cities"
import { WeeklyReportRoleTrends } from "@/components/blog/hiring/weekly-report-role-trends"
import { WeeklyReportSkills } from "@/components/blog/hiring/weekly-report-skills"
import { WeeklyReportTotals } from "@/components/blog/hiring/weekly-report-totals"
import { COUNTRIES_CANADA_FIRST } from "@/lib/blog-hiring/regions"

export function WeeklyReportBody() {
	return (
		<>
			<WeeklyReportTotals />
			<WeeklyReportRoleTrends />
			{COUNTRIES_CANADA_FIRST.map((country) => (
				<WeeklyReportCities key={country} country={country} />
			))}
			<WeeklyReportSkills />
		</>
	)
}
