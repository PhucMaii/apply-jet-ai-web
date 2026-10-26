import type { RedditOutreachStats } from "@/hooks/use-reddit-outreach-stats"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import { cn } from "@/lib/utils"

interface OutreachSummaryProps {
	stats: RedditOutreachStats
	className?: string
}

function formatPercent(part: number, whole: number) {
	if (whole <= 0) return "0%"
	return `${Math.round((part / whole) * 100)}%`
}

export function OutreachSummary({ stats, className }: OutreachSummaryProps) {
	const repliedShare =
		stats.totalReplies > 0 ? stats.repliedCount / stats.totalReplies : 0
	const draftShare =
		stats.totalReplies > 0 ? stats.pendingDrafts / stats.totalReplies : 0

	const ringStyle = {
		background: `conic-gradient(
			var(--outreach-accent) 0 ${repliedShare * 100}%,
			var(--outreach-accent-soft) ${repliedShare * 100}% ${(repliedShare + draftShare) * 100}%,
			var(--outreach-sunken) ${(repliedShare + draftShare) * 100}% 100%
		)`,
	} as const

	return (
		<section className={cn("grid gap-4 lg:grid-cols-2", className)}>
			<div className="rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)] p-5 shadow-[var(--outreach-shadow)] sm:p-6">
				<p className="text-xs font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
					{OUTREACH_COPY.statsPosts}
				</p>
				<p className="mt-2 font-display text-4xl font-semibold tracking-tight tabular-nums">
					{stats.postsFetched.toLocaleString()}
				</p>
				<div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--outreach-border)] pt-4 sm:grid-cols-3">
					<div>
						<p className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.statsDrafts}
						</p>
						<p className="mt-1 text-lg font-semibold tabular-nums">
							{stats.draftsCreated.toLocaleString()}
						</p>
					</div>
					<div>
						<p className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.statsReplied}
						</p>
						<p className="mt-1 text-lg font-semibold tabular-nums text-[var(--outreach-accent-ink)]">
							{stats.repliedCount.toLocaleString()}
						</p>
					</div>
					<div>
						<p className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.statsPending}
						</p>
						<p className="mt-1 text-lg font-semibold tabular-nums">
							{stats.pendingDrafts.toLocaleString()}
						</p>
					</div>
				</div>
			</div>

			<div className="rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)] p-5 shadow-[var(--outreach-shadow)] sm:p-6">
				<div className="flex flex-col gap-6 sm:flex-row sm:items-center">
					<div
						className="relative mx-auto size-28 shrink-0 rounded-full p-3 sm:mx-0"
						style={ringStyle}
						aria-hidden
					>
						<div className="flex size-full items-center justify-center rounded-full bg-[var(--outreach-panel)]">
							<span className="text-lg font-semibold tabular-nums">
								{formatPercent(stats.repliedCount, stats.totalReplies)}
							</span>
						</div>
					</div>

					<div className="min-w-0 flex-1 space-y-3">
						<p className="text-sm font-semibold">
							{OUTREACH_COPY.compositionTitle}
						</p>
						{stats.totalReplies === 0 ? (
							<p className="text-sm text-[var(--outreach-muted)]">
								{OUTREACH_COPY.compositionEmpty}
							</p>
						) : (
							<ul className="space-y-2.5 text-sm">
								<li className="flex items-center justify-between gap-3">
									<span className="inline-flex items-center gap-2 text-[var(--outreach-muted)]">
										<span className="size-2.5 rounded-full bg-[var(--outreach-accent)]" />
										{OUTREACH_COPY.compositionReplied}
									</span>
									<span className="font-medium tabular-nums">
										{stats.repliedCount.toLocaleString()}
									</span>
								</li>
								<li className="flex items-center justify-between gap-3">
									<span className="inline-flex items-center gap-2 text-[var(--outreach-muted)]">
										<span className="size-2.5 rounded-full bg-[var(--outreach-accent-soft)] ring-1 ring-[var(--outreach-accent)]/30" />
										{OUTREACH_COPY.compositionDraft}
									</span>
									<span className="font-medium tabular-nums">
										{stats.pendingDrafts.toLocaleString()}
									</span>
								</li>
							</ul>
						)}
						<div className="grid grid-cols-2 gap-3 border-t border-[var(--outreach-border)] pt-3 text-xs">
							<div>
								<p className="text-[var(--outreach-muted)]">
									{OUTREACH_COPY.statsMentionRate}
								</p>
								<p className="mt-1 text-sm font-semibold tabular-nums">
									{formatPercent(stats.mentionCount, stats.totalReplies)}
								</p>
							</div>
							<div>
								<p className="text-[var(--outreach-muted)]">
									{OUTREACH_COPY.statsCareerShare}
								</p>
								<p className="mt-1 text-sm font-semibold tabular-nums">
									{formatPercent(
										stats.careerRelatedCount,
										stats.totalReplies,
									)}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
