import { Link } from "react-router-dom"
import { HIRING_CITIES } from "@/lib/blog-hiring/config"
import { HIRING_PAGE_SLUG } from "@/lib/blog-hiring/pages"
import { COUNTRIES_CANADA_FIRST, COUNTRY_LABEL } from "@/lib/blog-hiring/regions"
import { blogHiringCityPath } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface HiringCityNavProps {
	activeCitySlug: string
}

export function HiringCityNav({ activeCitySlug }: HiringCityNavProps) {
	return (
		<nav aria-label="Entry-level jobs by city" className="space-y-5">
			{COUNTRIES_CANADA_FIRST.map((country) => (
				<div key={country}>
					<h3 className="text-xs font-semibold uppercase tracking-wide text-landing-muted">
						{COUNTRY_LABEL[country]}
					</h3>
					<ul className="mt-2 flex flex-wrap gap-2">
						{HIRING_CITIES.filter((city) => city.country === country).map(
							(city) => (
								<li key={city.slug}>
									<Link
										to={blogHiringCityPath(HIRING_PAGE_SLUG.cityToday, city.slug)}
										aria-current={city.slug === activeCitySlug ? "page" : undefined}
										className={cn(
											"inline-block rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
											city.slug === activeCitySlug
												? "border-landing-primary/40 bg-landing-primary/10 text-landing-primary"
												: "border-landing-border bg-landing-paper text-landing-muted hover:text-landing-ink",
										)}
									>
										{city.name}
									</Link>
								</li>
							),
						)}
					</ul>
				</div>
			))}
		</nav>
	)
}
