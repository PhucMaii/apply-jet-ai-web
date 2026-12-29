import { Lock } from "lucide-react"
import { LandingSignupLink } from "@/components/landing/landing-signup-link"
import { PointsBadge } from "@/components/resume-score/points-badge"
import { Button } from "@/components/ui/button"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import { sumPoints } from "@/lib/resume-score/score-resume-match"
import type { MatchSuggestion } from "@/types/resume-score"

interface LockedSuggestionsProps {
	suggestions: MatchSuggestion[]
}

const PREVIEW_ROW_COUNT = 4
const CTA_LOCATION = "resume_score_locked"

/** Stand-in text: the real fixes never reach the page while they are locked. */
const PLACEHOLDER = {
	title: "Show your experience with this skill",
	detail:
		"This job lists it as a requirement. Say where you used it and what came of it.",
}

const { locked: LOCKED_COPY } = RESUME_SCORE_COPY

export function LockedSuggestions({ suggestions }: LockedSuggestionsProps) {
	const lockedPoints = Math.round(sumPoints(suggestions))

	return (
		<div className="relative min-h-72 overflow-hidden border-t border-hairline">
			<ul className="divide-y divide-hairline" aria-hidden>
				{suggestions.slice(0, PREVIEW_ROW_COUNT).map(({ id, points }) => (
					<li key={id} className="flex items-start justify-between gap-4 py-4">
						<div className="min-w-0 select-none blur-[6px]">
							<p className="font-semibold text-ink">{PLACEHOLDER.title}</p>
							<p className="mt-1 text-sm leading-relaxed text-ink-muted">
								{PLACEHOLDER.detail}
							</p>
						</div>
						<PointsBadge points={points} />
					</li>
				))}
			</ul>

			<div className="absolute inset-0 flex items-center justify-center bg-surface/40 p-4">
				<div className="w-full max-w-sm rounded-xl border border-hairline bg-surface p-5 text-center shadow-pop">
					<Lock className="mx-auto size-5 text-brand" aria-hidden />
					<p className="mt-2 text-lg font-semibold text-ink">
						{LOCKED_COPY.title(suggestions.length)}
					</p>
					{lockedPoints > 0 ? (
						<p className="mt-1 text-sm text-ink-muted">
							{LOCKED_COPY.points(lockedPoints)}
						</p>
					) : null}
					<Button size="lg" className="mt-4 w-full" asChild>
						<LandingSignupLink location={CTA_LOCATION} label={LOCKED_COPY.cta}>
							{LOCKED_COPY.cta}
						</LandingSignupLink>
					</Button>
					<p className="mt-2 text-xs text-ink-muted">{LOCKED_COPY.note}</p>
				</div>
			</div>
		</div>
	)
}
