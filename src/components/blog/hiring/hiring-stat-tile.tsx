interface HiringStatTileProps {
	label: string
	value: string
	detail?: string
}

export function HiringStatTile({ label, value, detail }: HiringStatTileProps) {
	return (
		<div className="rounded-xl border border-landing-border bg-landing-paper p-5">
			<p className="text-xs font-semibold uppercase tracking-wider text-landing-muted">
				{label}
			</p>
			<p className="mt-2 font-display text-3xl font-semibold tabular-nums text-landing-ink">
				{value}
			</p>
			{detail ? (
				<p className="mt-1 text-sm text-landing-muted">{detail}</p>
			) : null}
		</div>
	)
}
