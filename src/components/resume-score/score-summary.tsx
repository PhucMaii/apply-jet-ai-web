import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScoreRing } from "@/components/ui/score-ring"
import { useCountUp } from "@/hooks/use-count-up"
import { FREE_SUGGESTION_COUNT } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import { projectScore } from "@/lib/resume-score/score-resume-match"
import type { MatchReport } from "@/types/resume-score"

interface ScoreSummaryProps {
	report: MatchReport
	onScoreAnother: () => void
}

const RING_SIZE = 168
const RING_STROKE = 12
const MAX_VISIBLE_KEYWORDS = 8

const { report: REPORT_COPY } = RESUME_SCORE_COPY

export function ScoreSummary({ report, onScoreAnother }: ScoreSummaryProps) {
	const { score, matchedKeywords, totalKeywords, suggestions } = report
	const animatedScore = useCountUp(score)
	const visibleKeywords = matchedKeywords.slice(0, MAX_VISIBLE_KEYWORDS)
	const hiddenKeywordCount = matchedKeywords.length - visibleKeywords.length
	const projectedScore = projectScore({
		score,
		fixes: suggestions.slice(0, FREE_SUGGESTION_COUNT),
	})

	return (
		<div className="rounded-xl border border-hairline bg-surface p-6 text-center shadow-card lg:sticky lg:top-24">
			<h3 className="text-base font-semibold text-ink">
				{REPORT_COPY.scoreLabel}
			</h3>
			<ScoreRing
				value={animatedScore}
				size={RING_SIZE}
				strokeWidth={RING_STROKE}
				label={REPORT_COPY.scoreLabel}
				className="mt-4"
				valueClassName="font-display text-5xl"
			/>
			{projectedScore > score ? (
				<p className="mt-4 text-base font-medium text-ink text-balance">
					{REPORT_COPY.projected(projectedScore)}
				</p>
			) : null}

			<div className="mt-6 border-t border-hairline pt-5 text-left">
				<p className="text-sm font-semibold text-ink">
					{REPORT_COPY.matchedTitle}
				</p>
				<p className="mt-1 text-sm text-ink-muted">
					{visibleKeywords.length > 0
						? REPORT_COPY.keywords(matchedKeywords.length, totalKeywords)
						: REPORT_COPY.noneMatched}
				</p>
				<ul className="mt-3 flex flex-wrap gap-1.5">
					{visibleKeywords.map((keyword) => (
						<li
							key={keyword}
							className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800"
						>
							{keyword}
						</li>
					))}
					{hiddenKeywordCount > 0 ? (
						<li className="px-1 py-1 text-xs font-medium text-ink-muted">
							{REPORT_COPY.moreMatched(hiddenKeywordCount)}
						</li>
					) : null}
				</ul>
			</div>

			<Button
				type="button"
				variant="ghost"
				size="sm"
				className="mt-5"
				onClick={onScoreAnother}
			>
				<RotateCcw aria-hidden />
				{REPORT_COPY.scoreAnother}
			</Button>
		</div>
	)
}
