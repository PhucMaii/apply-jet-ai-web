import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"

interface PointsBadgeProps {
	points: number
}

export function PointsBadge({ points }: PointsBadgeProps) {
	const roundedPoints = Math.round(points)
	if (roundedPoints < 1) return null

	return (
		<span className="shrink-0 rounded-md bg-brand-soft px-2 py-1 text-xs font-semibold tabular-nums text-brand-ink">
			{RESUME_SCORE_COPY.report.points(roundedPoints)}
		</span>
	)
}
