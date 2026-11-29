import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"

export interface HiringLink {
	key: string
	to: string
	label: string
}

interface HiringLinkListProps {
	links: readonly HiringLink[]
}

export function HiringLinkList({ links }: HiringLinkListProps) {
	return (
		<ul className="divide-y divide-landing-border rounded-xl border border-landing-border bg-landing-paper">
			{links.map((link) => (
				<li key={link.key}>
					<Link
						to={link.to}
						className="group flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-landing-ink transition-colors hover:text-landing-primary"
					>
						{link.label}
						<ArrowRight
							className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
							aria-hidden
						/>
					</Link>
				</li>
			))}
		</ul>
	)
}
