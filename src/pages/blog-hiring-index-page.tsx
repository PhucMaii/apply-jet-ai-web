import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { BlogPageShell } from "@/components/blog/blog-page-shell"
import { HiringCityNav } from "@/components/blog/hiring/hiring-city-nav"
import { HiringPageCard } from "@/components/blog/hiring/hiring-page-card"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import {
	ROLE_HIRING_PAGES,
	SERIES_HIRING_PAGES,
} from "@/lib/blog-hiring/pages"
import { ROUTES } from "@/lib/constants"
import { useDocumentMeta } from "@/lib/use-document-meta"

const HIRING_INDEX_META = {
	title: "Live Hiring Data for Canada & the US | ApplyJet",
	description:
		"New jobs in Canada and the US by field and city, updated daily—plus a weekly hiring report, skill of the week and who’s hiring new grads, from real postings.",
} as const

const NO_ACTIVE_CITY = ""

export function BlogHiringIndexPage() {
	useDocumentMeta(HIRING_INDEX_META)

	return (
		<BlogPageShell>
			<Link
				to={ROUTES.blog}
				className="inline-flex items-center gap-1.5 text-sm font-medium text-landing-muted transition-colors hover:text-landing-primary"
			>
				<ArrowLeft className="size-3.5" aria-hidden />
				Blog
			</Link>
			<header className="mt-6 max-w-3xl">
				<p className="text-sm font-medium text-landing-primary">
					Live hiring data
				</p>
				<h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-landing-ink sm:text-4xl">
					Who's hiring right now in Canada and the US
				</h1>
				<p className="mt-4 text-base leading-relaxed text-landing-muted sm:text-lg">
					These pages update on their own from the ApplyJet job feed, which
					pulls postings directly from company hiring systems. Canadian roles
					come first, then the United States. Use them to find fresh roles,
					see which skills employers keep asking for, and time your
					applications.
				</p>
			</header>
			<HiringSection title="Daily and weekly series">
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{SERIES_HIRING_PAGES.map((page) => (
						<HiringPageCard key={page.slug} page={page} />
					))}
				</div>
			</HiringSection>
			<HiringSection
				title="New jobs by field"
				description="The newest roles in each field from the last 7 days, refreshed daily."
			>
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
					{ROLE_HIRING_PAGES.map((page) => (
						<HiringPageCard key={page.slug} page={page} />
					))}
				</div>
			</HiringSection>
			<HiringSection
				title="Entry-level jobs by city"
				description="Today's new entry-level roles plus the week's openings in each city."
			>
				<HiringCityNav activeCitySlug={NO_ACTIVE_CITY} />
			</HiringSection>
		</BlogPageShell>
	)
}
