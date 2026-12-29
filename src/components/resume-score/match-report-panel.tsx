import { useEffect, useRef } from "react"
import { LockedSuggestions } from "@/components/resume-score/locked-suggestions"
import { MemberActions } from "@/components/resume-score/member-actions"
import { ScoreSummary } from "@/components/resume-score/score-summary"
import { SignupActions } from "@/components/resume-score/signup-actions"
import { SuggestionList } from "@/components/resume-score/suggestion-list"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"
import { FREE_SUGGESTION_COUNT } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import type { MatchReport, MatchSaveStatus } from "@/types/resume-score"

interface MatchReportPanelProps {
	report: MatchReport
	applicationId: string | null
	saveStatus: MatchSaveStatus
	onRetrySave: () => void
	onScoreAnother: () => void
}

const { report: REPORT_COPY } = RESUME_SCORE_COPY

export function MatchReportPanel({
	report,
	applicationId,
	saveStatus,
	onRetrySave,
	onScoreAnother,
}: MatchReportPanelProps) {
	const { user } = useAuth()
	const panelRef = useRef<HTMLDivElement>(null)
	const isFreshScore = saveStatus !== "idle"

	useEffect(() => {
		if (isFreshScore) panelRef.current?.focus()
	}, [isFreshScore])

	const isMember = Boolean(user)
	const { suggestions } = report
	const visibleSuggestions = isMember
		? suggestions
		: suggestions.slice(0, FREE_SUGGESTION_COUNT)
	const lockedSuggestions = suggestions.slice(visibleSuggestions.length)

	return (
		<div
			ref={panelRef}
			tabIndex={-1}
			className="grid scroll-mt-24 items-start gap-6 focus:outline-none lg:grid-cols-[20rem_1fr]"
		>
			<ScoreSummary report={report} onScoreAnother={onScoreAnother} />

			<div className="min-w-0 space-y-6">
				{saveStatus === "failed" ? (
					<div
						role="alert"
						className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
					>
						{RESUME_SCORE_COPY.saveFailed}
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={onRetrySave}
						>
							{RESUME_SCORE_COPY.retrySave}
						</Button>
					</div>
				) : null}

				{isMember && applicationId ? (
					<MemberActions applicationId={applicationId} />
				) : null}

				<div className="rounded-xl border border-hairline bg-surface p-5 shadow-card sm:p-6">
					<h3 className="font-display text-xl font-semibold text-ink">
						{isMember
							? REPORT_COPY.allSuggestionsTitle
							: REPORT_COPY.suggestionsTitle}
					</h3>
					{suggestions.length > 0 ? (
						<SuggestionList suggestions={visibleSuggestions} />
					) : (
						<p className="mt-2 text-sm text-ink-muted">
							{REPORT_COPY.noSuggestions}
						</p>
					)}
					{lockedSuggestions.length > 0 ? (
						<LockedSuggestions suggestions={lockedSuggestions} />
					) : null}
				</div>

				{isMember ? null : <SignupActions />}
			</div>
		</div>
	)
}
