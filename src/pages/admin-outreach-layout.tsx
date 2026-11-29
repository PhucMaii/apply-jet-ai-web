import { Outlet, useLocation } from "react-router-dom"
import { OutreachHeaderActions } from "@/components/admin/outreach/outreach-header-actions"
import { OutreachShell } from "@/components/admin/outreach/outreach-shell"
import { OutreachWorkspaceProvider } from "@/context/outreach-workspace-context"
import { useOutreachFetch } from "@/hooks/use-outreach-fetch"
import { useRedditOutreachStats } from "@/hooks/use-reddit-outreach-stats"
import { useRedditPosts } from "@/hooks/use-reddit-posts"
import { useRedditReplyStatuses } from "@/hooks/use-reddit-reply-statuses"
import { ROUTES } from "@/lib/constants"
import { OUTREACH_NAV } from "@/lib/outreach-dashboard"

function OutreachLayoutInner() {
	const location = useLocation()
	const { isFetching, fetchPosts, refreshAll } = useOutreachFetch()

	// Warm cache while shell is mounted so Overview ↔ Queue never cold-loads.
	const posts = useRedditPosts(true)
	const statuses = useRedditReplyStatuses(true)
	const stats = useRedditOutreachStats(true)

	const activeNav =
		location.pathname === ROUTES.adminRedditQueue
			? OUTREACH_NAV.queue
			: location.pathname === ROUTES.adminRedditContent
				? OUTREACH_NAV.content
				: OUTREACH_NAV.overview

	const isRefreshing =
		posts.isRefreshing || statuses.isRefreshing || stats.isRefreshing

	return (
		<OutreachShell
			activeNav={activeNav}
			headerActions={
				<OutreachHeaderActions
					isFetching={isFetching}
					isRefreshing={isRefreshing}
					onFetch={() => void fetchPosts()}
					onRefresh={() => void refreshAll()}
				/>
			}
		>
			<div className="mx-auto w-full max-w-6xl pb-20 md:pb-0">
				<Outlet />
			</div>
		</OutreachShell>
	)
}

export function AdminOutreachLayout() {
	return (
		<OutreachWorkspaceProvider>
			<OutreachLayoutInner />
		</OutreachWorkspaceProvider>
	)
}
