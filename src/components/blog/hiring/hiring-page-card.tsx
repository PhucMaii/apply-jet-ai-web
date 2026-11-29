import { Link } from "react-router-dom"
import { ArrowRight, Radio } from "lucide-react"
import { CADENCE_LABEL } from "@/lib/blog-hiring/editions"
import { fillCityTemplate } from "@/lib/blog-hiring/format"
import type { HiringPage } from "@/lib/blog-hiring/pages"
import { blogHiringPath } from "@/lib/constants"
import { cn } from "@/lib/utils"

const GENERIC_CITY_LABEL = "your city"

interface HiringPageCardProps {
	page: HiringPage
}

export function HiringPageCard({ page }: HiringPageCardProps) {
	const to = blogHiringPath(page.slug)

	return (
		<article
			className={cn(
				"group flex h-full flex-col rounded-xl border border-landing-border bg-landing-paper p-5 sm:p-6",
				"transition-[transform,border-color] duration-300 ease-out",
				"hover:-translate-y-0.5 hover:border-landing-primary/25",
			)}
		>
			<p className="inline-flex items-center gap-1.5 text-xs font-semibold text-landing-primary">
				<Radio className="size-3.5" aria-hidden />
				{CADENCE_LABEL[page.cadence]}
			</p>
			<h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-landing-ink">
				<Link to={to} className="transition-colors hover:text-landing-primary">
					{fillCityTemplate(page.title, GENERIC_CITY_LABEL)}
				</Link>
			</h3>
			<p className="mt-2 flex-1 text-sm leading-relaxed text-landing-muted">
				{page.summary}
			</p>
			<Link
				to={to}
				className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-landing-primary underline-offset-4 hover:underline"
				aria-hidden
				tabIndex={-1}
			>
				See the data
				<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
			</Link>
		</article>
	)
}
