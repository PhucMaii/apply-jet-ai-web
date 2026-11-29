import { Link } from "react-router-dom"
import { ArrowLeft, Radio } from "lucide-react"
import { BlogAuthorByline } from "@/components/blog/blog-author-byline"
import { CADENCE_LABEL, formatEditionDate } from "@/lib/blog-hiring/editions"
import type { HiringCadence } from "@/lib/blog-hiring/types"
import { ROUTES } from "@/lib/constants"

interface HiringPageHeaderProps {
	title: string
	cadence: HiringCadence
	editionStart: Date
	intro: readonly string[]
}

export function HiringPageHeader({
	title,
	cadence,
	editionStart,
	intro,
}: HiringPageHeaderProps) {
	return (
		<header>
			<nav className="flex flex-wrap items-center gap-2 text-sm text-landing-muted">
				<Link
					to={ROUTES.blog}
					className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-landing-primary"
				>
					<ArrowLeft className="size-3.5" aria-hidden />
					Blog
				</Link>
				<span aria-hidden>/</span>
				<Link
					to={ROUTES.blogHiring}
					className="font-medium transition-colors hover:text-landing-primary"
				>
					Live hiring data
				</Link>
			</nav>
			<p className="mt-8 inline-flex items-center gap-2 rounded-full border border-landing-primary/25 bg-landing-primary/10 px-3 py-1 text-xs font-semibold text-landing-primary">
				<Radio className="size-3.5" aria-hidden />
				{CADENCE_LABEL[cadence]} · Edition of{" "}
				<time dateTime={editionStart.toISOString().slice(0, 10)}>
					{formatEditionDate(editionStart)}
				</time>
			</p>
			<h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-landing-ink sm:text-4xl sm:leading-tight">
				{title}
			</h1>
			{intro.map((paragraph) => (
				<p
					key={paragraph}
					className="mt-4 text-base leading-relaxed text-landing-muted sm:text-lg"
				>
					{paragraph}
				</p>
			))}
			<BlogAuthorByline className="mt-6" />
		</header>
	)
}
