import { Link } from "react-router-dom"
import { OutreachSummary } from "@/components/admin/outreach/outreach-summary"
import { useRedditOutreachStats } from "@/hooks/use-reddit-outreach-stats"
import { ROUTES } from "@/lib/constants"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"

export function AdminRedditOverviewPage() {
	const { stats } = useRedditOutreachStats(true)

	return (
		<div className="space-y-6">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight">
					{OUTREACH_COPY.pageTitle}
				</h1>
				<p className="mt-1 max-w-2xl text-sm text-[var(--outreach-muted)]">
					{OUTREACH_COPY.pageSubtitle}
				</p>
			</header>

			<OutreachSummary stats={stats} />

			<div className="rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)] p-5 shadow-[var(--outreach-shadow)] sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p className="text-sm font-semibold">
							{OUTREACH_COPY.jumpTitle}
						</p>
						<p className="mt-1 text-sm text-[var(--outreach-muted)]">
							{OUTREACH_COPY.jumpMeta(
								stats.pendingDrafts,
								stats.postsFetched,
							)}
						</p>
					</div>
					<Link
						to={ROUTES.adminRedditQueue}
						className="inline-flex h-10 items-center rounded-full bg-[var(--outreach-ink)] px-4 text-sm font-semibold text-white"
					>
						{OUTREACH_COPY.jumpCta}
					</Link>
				</div>
			</div>
		</div>
	)
}
