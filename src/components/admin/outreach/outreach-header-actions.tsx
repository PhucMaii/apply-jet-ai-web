import { Loader2, Radar, RefreshCw } from "lucide-react"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"

interface OutreachHeaderActionsProps {
	isFetching: boolean
	isRefreshing: boolean
	onFetch: () => void
	onRefresh: () => void
}

export function OutreachHeaderActions({
	isFetching,
	isRefreshing,
	onFetch,
	onRefresh,
}: OutreachHeaderActionsProps) {
	return (
		<>
			<button
				type="button"
				onClick={onFetch}
				disabled={isFetching || isRefreshing}
				className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--outreach-accent)] px-3.5 text-sm font-semibold text-white hover:brightness-105 disabled:opacity-60"
			>
				{isFetching ? (
					<Loader2 className="size-4 animate-spin" aria-hidden />
				) : (
					<Radar className="size-4" aria-hidden />
				)}
				{isFetching ? OUTREACH_COPY.fetching : OUTREACH_COPY.fetchPosts}
			</button>
			<button
				type="button"
				onClick={onRefresh}
				disabled={isRefreshing || isFetching}
				className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--outreach-border)] bg-white px-3.5 text-sm font-medium hover:bg-[var(--outreach-sunken)] disabled:opacity-60"
			>
				{isRefreshing ? (
					<Loader2 className="size-4 animate-spin" aria-hidden />
				) : (
					<RefreshCw className="size-4" aria-hidden />
				)}
				{OUTREACH_COPY.reload}
			</button>
		</>
	)
}
