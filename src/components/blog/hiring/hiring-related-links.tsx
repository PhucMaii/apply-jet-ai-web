import { HiringLinkList } from "@/components/blog/hiring/hiring-link-list"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { getBlogPostBySlug } from "@/lib/blog"
import { fillCityTemplate } from "@/lib/blog-hiring/format"
import {
	HIRING_PAGES,
	type HiringPageGroup,
	type HiringPageSlug,
} from "@/lib/blog-hiring/pages"
import { blogHiringPath, blogPostPath } from "@/lib/constants"

const GENERIC_CITY_LABEL = "your city"

const LIVE_LINKS_TITLE: Record<HiringPageGroup, string> = {
	series: "More live hiring data",
	role: "Jobs in other fields",
}

interface HiringRelatedLinksProps {
	currentSlug: HiringPageSlug
	group: HiringPageGroup
	postSlugs: readonly string[]
}

export function HiringRelatedLinks({
	currentSlug,
	group,
	postSlugs,
}: HiringRelatedLinksProps) {
	const guideLinks = postSlugs
		.map(getBlogPostBySlug)
		.filter((post) => post !== undefined)
		.map((post) => ({
			key: post.slug,
			to: blogPostPath(post.slug),
			label: post.title,
		}))

	const liveLinks = HIRING_PAGES.filter(
		(page) => page.group === group && page.slug !== currentSlug,
	).map((page) => ({
		key: page.slug,
		to: blogHiringPath(page.slug),
		label: fillCityTemplate(page.title, GENERIC_CITY_LABEL),
	}))

	return (
		<div className="grid gap-x-8 sm:grid-cols-2">
			{guideLinks.length > 0 ? (
				<HiringSection title="Guides for this search">
					<HiringLinkList links={guideLinks} />
				</HiringSection>
			) : null}
			<HiringSection title={LIVE_LINKS_TITLE[group]}>
				<HiringLinkList links={liveLinks} />
			</HiringSection>
		</div>
	)
}
