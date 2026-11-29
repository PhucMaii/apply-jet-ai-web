import { Navigate, useParams } from "react-router-dom"
import { BlogPageShell } from "@/components/blog/blog-page-shell"
import { BlogSignupCta } from "@/components/blog/blog-signup-cta"
import { HiringPageBody } from "@/components/blog/hiring/hiring-page-body"
import { HiringPageHeader } from "@/components/blog/hiring/hiring-page-header"
import { HiringRelatedLinks } from "@/components/blog/hiring/hiring-related-links"
import { useHiringCity } from "@/hooks/use-hiring-city"
import { getEditionStart } from "@/lib/blog-hiring/editions"
import { fillCityTemplate } from "@/lib/blog-hiring/format"
import { getHiringPage } from "@/lib/blog-hiring/pages"
import { ROUTES, blogHiringPath } from "@/lib/constants"
import { useDocumentMeta } from "@/lib/use-document-meta"

const FALLBACK_META = {
	title: "Live Hiring Data | ApplyJet",
	description: "New jobs, hiring trends and in-demand skills from our live job feed.",
}

export function BlogHiringPage() {
	const { hiringSlug = "", citySlug } = useParams<{
		hiringSlug: string
		citySlug?: string
	}>()
	const page = getHiringPage(hiringSlug)
	const city = useHiringCity()
	const cityName = city?.name ?? ""

	useDocumentMeta({
		title: page ? fillCityTemplate(page.seoTitle, cityName) : FALLBACK_META.title,
		description: page
			? fillCityTemplate(page.seoDescription, cityName)
			: FALLBACK_META.description,
	})

	if (!page) {
		return <Navigate to={ROUTES.blogHiring} replace />
	}

	const isUnsupportedCityUrl =
		citySlug !== undefined && (page.kind !== "cityToday" || !city)
	if (isUnsupportedCityUrl || !city) {
		return <Navigate to={blogHiringPath(page.slug)} replace />
	}

	return (
		<BlogPageShell width="article">
			<HiringPageHeader
				title={fillCityTemplate(page.title, city.name)}
				cadence={page.cadence}
				editionStart={getEditionStart(page.cadence)}
				intro={page.intro}
			/>
			<HiringPageBody page={page} city={city} />
			<BlogSignupCta location="blog_hiring" />
			<HiringRelatedLinks
				currentSlug={page.slug}
				group={page.group}
				postSlugs={page.relatedPostSlugs}
			/>
		</BlogPageShell>
	)
}
