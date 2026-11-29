import type { ReactNode } from "react"
import { CityTodayBody } from "@/components/blog/hiring/city-today-body"
import { NewGradCompaniesBody } from "@/components/blog/hiring/new-grad-companies-body"
import { PostingDecodedBody } from "@/components/blog/hiring/posting-decoded-body"
import { RecentJobsBody } from "@/components/blog/hiring/recent-jobs-body"
import { SkillOfWeekBody } from "@/components/blog/hiring/skill-of-week-body"
import { WeeklyReportBody } from "@/components/blog/hiring/weekly-report-body"
import type { HiringPage, HiringPageKind } from "@/lib/blog-hiring/pages"
import type { HiringCity } from "@/lib/blog-hiring/types"

interface HiringPageBodyProps {
	page: HiringPage
	city: HiringCity
}

const BODY_BY_KIND: Record<
	HiringPageKind,
	(props: HiringPageBodyProps) => ReactNode
> = {
	recentJobs: ({ page }) =>
		page.kind === "recentJobs" ? (
			<RecentJobsBody config={page.recentJobs} />
		) : null,
	cityToday: ({ city }) => <CityTodayBody city={city} />,
	newGradCompanies: () => <NewGradCompaniesBody />,
	postingDecoded: () => <PostingDecodedBody />,
	weeklyReport: () => <WeeklyReportBody />,
	skillOfWeek: () => <SkillOfWeekBody />,
}

export function HiringPageBody({ page, city }: HiringPageBodyProps) {
	return <>{BODY_BY_KIND[page.kind]({ page, city })}</>
}
