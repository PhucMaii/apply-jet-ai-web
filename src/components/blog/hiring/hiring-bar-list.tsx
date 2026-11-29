const PERCENT_SCALE = 100

export interface HiringBarItem {
	label: string
	value: number
	valueLabel: string
	detail?: string
}

interface HiringBarListProps {
	items: readonly HiringBarItem[]
	label: string
}

export function HiringBarList({ items, label }: HiringBarListProps) {
	const maxValue = Math.max(...items.map((item) => item.value), 1)

	return (
		<ol
			aria-label={label}
			className="space-y-3 rounded-xl border border-landing-border bg-landing-paper p-4 sm:p-5"
		>
			{items.map((item) => (
				<li key={item.label}>
					<div className="flex items-baseline justify-between gap-3 text-sm">
						<span className="font-medium text-landing-ink">{item.label}</span>
						<span className="shrink-0 tabular-nums text-landing-muted">
							{item.valueLabel}
							{item.detail ? (
								<span className="ml-2 text-xs">{item.detail}</span>
							) : null}
						</span>
					</div>
					<div className="mt-1.5 h-2 overflow-hidden rounded-full bg-landing-sand" aria-hidden>
						<div
							className="h-full rounded-full bg-landing-primary/70"
							style={{ width: `${(item.value / maxValue) * PERCENT_SCALE}%` }}
						/>
					</div>
				</li>
			))}
		</ol>
	)
}
