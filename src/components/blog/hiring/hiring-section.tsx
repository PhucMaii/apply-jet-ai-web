import { useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface HiringSectionProps {
	title: string
	description?: ReactNode
	children: ReactNode
	className?: string
}

export function HiringSection({
	title,
	description,
	children,
	className,
}: HiringSectionProps) {
	const headingId = useId()

	return (
		<section className={cn("mt-12", className)} aria-labelledby={headingId}>
			<h2
				id={headingId}
				className="font-display text-2xl font-semibold tracking-tight text-landing-ink"
			>
				{title}
			</h2>
			{description ? (
				<p className="mt-2 text-sm leading-relaxed text-landing-muted">
					{description}
				</p>
			) : null}
			<div className="mt-5">{children}</div>
		</section>
	)
}
