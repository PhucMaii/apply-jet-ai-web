import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { Loader2, SearchX } from "lucide-react"
import { OutreachPostRow } from "@/components/admin/outreach/outreach-post-row"
import { OutreachQueueToolbar } from "@/components/admin/outreach/outreach-queue-toolbar"
import { useOutreachWorkspace } from "@/context/outreach-workspace-context"
import { usePersistedWindowScroll } from "@/hooks/use-persisted-window-scroll"
import { useRedditPosts } from "@/hooks/use-reddit-posts"
import { useRedditReplyStatuses } from "@/hooks/use-reddit-reply-statuses"
import { useQueryClient } from "@tanstack/react-query"
import {
	filterRedditPosts,
	sortRedditPosts,
	uniqueSubreddits,
} from "@/lib/admin-reddit-sort"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import {
	readOutreachQueueParams,
	writeOutreachQueueParams,
} from "@/lib/outreach-queue-params"
import { OUTREACH_QUERY_KEYS } from "@/lib/outreach-query-keys"

const QUEUE_SCROLL_STORAGE_KEY = "outreach-queue-scroll-y"

export function AdminRedditQueuePage() {
	const queryClient = useQueryClient()
	const [searchParams, setSearchParams] = useSearchParams()
	const { openDraftPostId, toggleDraftPostId } = useOutreachWorkspace()

	const { rows, loadError, loading } = useRedditPosts(true)
	const { statusByPostId, setLocalStatus } = useRedditReplyStatuses(true)
	usePersistedWindowScroll(
		QUEUE_SCROLL_STORAGE_KEY,
		!loading || rows.length > 0,
	)

	const { query, sort, subreddit, replyStatus } =
		readOutreachQueueParams(searchParams)

	const subreddits = useMemo(() => uniqueSubreddits(rows), [rows])

	const visibleRows = useMemo(() => {
		const filtered = filterRedditPosts(rows, {
			query,
			subreddit,
			replyStatus,
			statusByPostId,
		})
		return sortRedditPosts(filtered, sort)
	}, [rows, query, subreddit, replyStatus, statusByPostId, sort])

	function patchParams(
		patch: Parameters<typeof writeOutreachQueueParams>[1],
	) {
		setSearchParams(writeOutreachQueueParams(searchParams, patch), {
			replace: true,
		})
	}

	const showInitialLoader = loading && rows.length === 0

	return (
		<div className="space-y-6">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight">
					{OUTREACH_COPY.queueTitle}
				</h1>
				<p className="mt-1 max-w-2xl text-sm text-[var(--outreach-muted)]">
					{OUTREACH_COPY.queueSubtitle}
				</p>
			</header>

			{loadError ? (
				<div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
					{loadError}
				</div>
			) : null}

			{showInitialLoader ? (
				<div
					className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)]"
					aria-busy="true"
				>
					<Loader2
						className="size-7 animate-spin text-[var(--outreach-accent)]"
						aria-hidden
					/>
					<span className="text-sm text-[var(--outreach-muted)]">
						{OUTREACH_COPY.loading}
					</span>
				</div>
			) : null}

			{!loadError && !showInitialLoader && rows.length === 0 ? (
				<div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--outreach-border)] bg-[var(--outreach-panel)] px-6 py-16 text-center">
					<SearchX
						className="mb-3 size-8 text-[var(--outreach-muted)]"
						aria-hidden
					/>
					<p className="text-base font-semibold">
						{OUTREACH_COPY.emptyTitle}
					</p>
					<p className="mt-1 max-w-md text-sm text-[var(--outreach-muted)]">
						{OUTREACH_COPY.emptyDescription}
					</p>
				</div>
			) : null}

			{!loadError && rows.length > 0 ? (
				<>
					<OutreachQueueToolbar
						query={query}
						onQueryChange={(value) => patchParams({ query: value })}
						sort={sort}
						onSortChange={(value) => patchParams({ sort: value })}
						subreddit={subreddit}
						onSubredditChange={(value) =>
							patchParams({ subreddit: value })
						}
						subreddits={subreddits}
						replyStatus={replyStatus}
						onReplyStatusChange={(value) =>
							patchParams({ replyStatus: value })
						}
						resultCount={visibleRows.length}
					/>

					{visibleRows.length === 0 ? (
						<p className="py-10 text-center text-sm text-[var(--outreach-muted)]">
							{OUTREACH_COPY.noMatches}
						</p>
					) : (
						<ul className="space-y-3">
							{visibleRows.map((post) => (
								<li key={post.id}>
									<OutreachPostRow
										post={post}
										replyStatus={
											statusByPostId[post.post_id] ?? null
										}
										isDraftOpen={openDraftPostId === post.id}
										onToggleDraft={() =>
											toggleDraftPostId(post.id)
										}
										onReplyChanged={(status) => {
											if (status) {
												setLocalStatus(post.post_id, status)
											}
											void queryClient.invalidateQueries({
												queryKey: OUTREACH_QUERY_KEYS.stats,
											})
											void queryClient.invalidateQueries({
												queryKey:
													OUTREACH_QUERY_KEYS.replyStatuses,
											})
										}}
									/>
								</li>
							))}
						</ul>
					)}
				</>
			) : null}
		</div>
	)
}
