import { PointsBadge } from "@/components/resume-score/points-badge"
import type { MatchSuggestion } from "@/types/resume-score"

interface SuggestionListProps {
	suggestions: MatchSuggestion[]
}

export function SuggestionList({ suggestions }: SuggestionListProps) {
	return (
		<ol className="divide-y divide-hairline">
			{suggestions.map(({ id, title, detail, points }) => (
				<li key={id} className="flex items-start justify-between gap-4 py-4">
					<div className="min-w-0">
						<p className="font-semibold text-ink">{title}</p>
						<p className="mt-1 text-sm leading-relaxed text-ink-muted">
							{detail}
						</p>
					</div>
					<PointsBadge points={points} />
				</li>
			))}
		</ol>
	)
}
