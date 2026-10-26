import { Search } from "lucide-react"
import {
	REDDIT_SORT_OPTIONS,
	type RedditSort,
} from "@/lib/admin-reddit-copy"
import {
	OUTREACH_COPY,
	REPLY_STATUS_FILTER_OPTIONS,
	type ReplyStatusFilter,
} from "@/lib/outreach-dashboard"
import { cn } from "@/lib/utils"

interface OutreachQueueToolbarProps {
	query: string
	onQueryChange: (value: string) => void
	sort: RedditSort
	onSortChange: (value: RedditSort) => void
	subreddit: string | null
	onSubredditChange: (value: string | null) => void
	subreddits: string[]
	replyStatus: ReplyStatusFilter
	onReplyStatusChange: (value: ReplyStatusFilter) => void
	resultCount: number
}

export function OutreachQueueToolbar({
	query,
	onQueryChange,
	sort,
	onSortChange,
	subreddit,
	onSubredditChange,
	subreddits,
	replyStatus,
	onReplyStatusChange,
	resultCount,
}: OutreachQueueToolbarProps) {
	return (
		<div className="space-y-3 rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)] p-3 shadow-[var(--outreach-shadow)] sm:p-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
				<div className="relative min-w-0 flex-1">
					<Search
						className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--outreach-muted)]"
						aria-hidden
					/>
					<input
						value={query}
						onChange={(event) => onQueryChange(event.target.value)}
						placeholder={OUTREACH_COPY.searchPlaceholder}
						className="h-10 w-full rounded-full border border-[var(--outreach-border)] bg-[var(--outreach-sunken)] pl-9 pr-3 text-sm outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/10"
						aria-label={OUTREACH_COPY.searchPlaceholder}
					/>
				</div>
				<p className="shrink-0 text-sm text-[var(--outreach-muted)]">
					{OUTREACH_COPY.shownCount(resultCount)}
				</p>
			</div>

			<div
				className="flex flex-wrap gap-1.5"
				role="group"
				aria-label={OUTREACH_COPY.replyStatusLabel}
			>
				{REPLY_STATUS_FILTER_OPTIONS.map((option) => {
					const isActive = replyStatus === option.value
					return (
						<button
							key={option.value}
							type="button"
							onClick={() => onReplyStatusChange(option.value)}
							aria-pressed={isActive}
							className={cn(
								"rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
								isActive
									? "bg-[var(--outreach-accent)] text-white"
									: "bg-[var(--outreach-sunken)] text-[var(--outreach-muted)] hover:text-[var(--outreach-ink)]",
							)}
						>
							{option.label}
						</button>
					)
				})}
			</div>

			<div
				className="flex flex-wrap gap-1.5"
				role="group"
				aria-label="Sort"
			>
				{REDDIT_SORT_OPTIONS.map((option) => {
					const isActive = sort === option.value
					return (
						<button
							key={option.value}
							type="button"
							onClick={() => onSortChange(option.value)}
							aria-pressed={isActive}
							className={cn(
								"rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
								isActive
									? "bg-[var(--outreach-ink)] text-white"
									: "bg-[var(--outreach-sunken)] text-[var(--outreach-muted)] hover:text-[var(--outreach-ink)]",
							)}
						>
							{option.label}
						</button>
					)
				})}
			</div>

			{subreddits.length > 0 ? (
				<div className="flex gap-1.5 overflow-x-auto pb-0.5">
					<button
						type="button"
						onClick={() => onSubredditChange(null)}
						className={cn(
							"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold",
							subreddit === null
								? "bg-[var(--outreach-accent)] text-white"
								: "bg-[var(--outreach-sunken)] text-[var(--outreach-muted)]",
						)}
					>
						{OUTREACH_COPY.allSubs}
					</button>
					{subreddits.map((name) => {
						const isActive = subreddit === name
						return (
							<button
								key={name}
								type="button"
								onClick={() =>
									onSubredditChange(isActive ? null : name)
								}
								className={cn(
									"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold",
									isActive
										? "bg-[var(--outreach-accent)] text-white"
										: "bg-[var(--outreach-sunken)] text-[var(--outreach-muted)]",
								)}
							>
								r/{name}
							</button>
						)
					})}
				</div>
			) : null}
		</div>
	)
}
