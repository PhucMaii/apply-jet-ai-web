import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
	ADMIN_REDDIT_COPY,
	REDDIT_SORT_OPTIONS,
	type RedditSort,
} from "@/lib/admin-reddit-copy"
import { cn } from "@/lib/utils"

interface RedditPostsToolbarProps {
	query: string
	onQueryChange: (value: string) => void
	sort: RedditSort
	onSortChange: (value: RedditSort) => void
	subreddit: string | null
	onSubredditChange: (value: string | null) => void
	subreddits: string[]
	resultCount: number
}

export function RedditPostsToolbar({
	query,
	onQueryChange,
	sort,
	onSortChange,
	subreddit,
	onSubredditChange,
	subreddits,
	resultCount,
}: RedditPostsToolbarProps) {
	return (
		<div className="sticky top-0 z-10 space-y-3 rounded-2xl border border-hairline bg-surface/95 p-3 shadow-[var(--shadow-card)] backdrop-blur-md sm:p-4">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="relative min-w-0 flex-1">
					<Search
						className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
						aria-hidden
					/>
					<Input
						value={query}
						onChange={(event) => onQueryChange(event.target.value)}
						placeholder={ADMIN_REDDIT_COPY.searchPlaceholder}
						className="h-10 pl-9"
						aria-label={ADMIN_REDDIT_COPY.searchPlaceholder}
					/>
				</div>
				<p className="shrink-0 text-sm text-ink-muted lg:text-right">
					{ADMIN_REDDIT_COPY.postCount(resultCount)}
				</p>
			</div>

			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div
					className="flex flex-wrap gap-1.5"
					role="group"
					aria-label={ADMIN_REDDIT_COPY.sortLabel}
				>
					{REDDIT_SORT_OPTIONS.map((option) => {
						const isActive = sort === option.value
						return (
							<Button
								key={option.value}
								type="button"
								size="sm"
								variant={isActive ? "default" : "ghost"}
								className={cn(
									"rounded-full",
									!isActive && "text-ink-muted",
								)}
								aria-pressed={isActive}
								onClick={() => onSortChange(option.value)}
							>
								{option.label}
							</Button>
						)
					})}
				</div>
			</div>

			{subreddits.length > 0 ? (
				<div className="flex gap-1.5 overflow-x-auto pb-0.5">
					<button
						type="button"
						onClick={() => onSubredditChange(null)}
						className={cn(
							"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
							subreddit === null
								? "bg-ink text-surface"
								: "bg-surface-sunken text-ink-muted hover:text-ink",
						)}
					>
						{ADMIN_REDDIT_COPY.allSubreddits}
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
									"shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
									isActive
										? "bg-brand text-primary-foreground"
										: "bg-surface-sunken text-ink-muted hover:text-ink",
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
