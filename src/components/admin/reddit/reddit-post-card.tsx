import { useState } from "react"
import {
	ArrowBigUp,
	ChevronDown,
	ChevronUp,
	ExternalLink,
	MessageSquareText,
	MessagesSquare,
} from "lucide-react"
import { formatDistanceToNowStrict } from "date-fns"
import { RedditDraftReplyPanel } from "@/components/admin/reddit/reddit-draft-reply-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { RedditPostRow } from "@/hooks/use-reddit-posts"
import {
	ADMIN_REDDIT_COPY,
	redditPostHref,
} from "@/lib/admin-reddit-copy"
import { cn } from "@/lib/utils"

interface RedditPostCardProps {
	post: RedditPostRow
	isDraftOpen: boolean
	onToggleDraft: () => void
}

function formatRelativeTime(value: string | null, createdUtc: number | null) {
	const date = value
		? new Date(value)
		: createdUtc
			? new Date(createdUtc * 1000)
			: null

	if (!date || Number.isNaN(date.getTime())) return "—"

	try {
		return formatDistanceToNowStrict(date, { addSuffix: true })
	} catch {
		return "—"
	}
}

export function RedditPostCard({
	post,
	isDraftOpen,
	onToggleDraft,
}: RedditPostCardProps) {
	const [isBodyExpanded, setIsBodyExpanded] = useState(false)
	const href = redditPostHref(post.url, post.permalink)
	const body = post.selftext?.trim() ?? ""
	const hasLongBody = body.length > 280

	return (
		<article
			className={cn(
				"overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[var(--shadow-card)]",
				"transition-[border-color,box-shadow] duration-200",
				"hover:border-hairline-strong hover:shadow-[var(--shadow-pop)]",
				isDraftOpen && "border-brand/30 ring-1 ring-brand/15",
			)}
		>
			<div className="flex">
				<aside
					className="flex w-12 shrink-0 flex-col items-center gap-1 bg-surface-sunken/80 px-1.5 py-3 sm:w-14"
					aria-label={ADMIN_REDDIT_COPY.upvote}
				>
					<ArrowBigUp
						className="size-5 text-brand"
						aria-hidden
						strokeWidth={1.75}
					/>
					<span className="text-sm font-bold tabular-nums text-ink">
						{post.score.toLocaleString()}
					</span>
					<span className="sr-only">{ADMIN_REDDIT_COPY.upvote}</span>
				</aside>

				<div className="min-w-0 flex-1 p-3 sm:p-4">
					<header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
						<span className="rounded-full bg-brand-soft px-2 py-0.5 font-semibold text-brand-ink">
							r/{post.subreddit}
						</span>
						<span aria-hidden>·</span>
						<span>u/{post.author ?? "unknown"}</span>
						<span aria-hidden>·</span>
						<time dateTime={post.created_at ?? undefined}>
							{formatRelativeTime(post.created_at, post.created_utc)}
						</time>
						{post.over_18 ? (
							<Badge tone="danger" size="sm">
								NSFW
							</Badge>
						) : null}
					</header>

					<h2 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink sm:text-xl">
						{href ? (
							<a
								href={href}
								target="_blank"
								rel="noreferrer"
								className="hover:text-brand hover:underline"
							>
								{post.title}
							</a>
						) : (
							post.title
						)}
					</h2>

					{body ? (
						<div className="mt-3">
							<p
								className={cn(
									"whitespace-pre-wrap text-sm leading-relaxed text-ink-muted",
									!isBodyExpanded && hasLongBody && "line-clamp-4",
								)}
							>
								{body}
							</p>
							{hasLongBody ? (
								<button
									type="button"
									className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
									onClick={() => setIsBodyExpanded((open) => !open)}
								>
									{isBodyExpanded ? (
										<>
											{ADMIN_REDDIT_COPY.showLess}
											<ChevronUp className="size-3.5" aria-hidden />
										</>
									) : (
										<>
											{ADMIN_REDDIT_COPY.readMore}
											<ChevronDown className="size-3.5" aria-hidden />
										</>
									)}
								</button>
							) : null}
						</div>
					) : (
						<p className="mt-3 text-sm italic text-ink-subtle">
							{ADMIN_REDDIT_COPY.noBody}
						</p>
					)}

					<footer className="mt-4 flex flex-wrap items-center gap-2">
						<span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-sunken px-2.5 py-1.5 text-xs font-medium text-ink-muted">
							<MessagesSquare className="size-3.5" aria-hidden />
							{post.num_comments.toLocaleString()}{" "}
							{ADMIN_REDDIT_COPY.comments.toLowerCase()}
						</span>

						<Button
							type="button"
							size="sm"
							variant={isDraftOpen ? "secondary" : "default"}
							onClick={onToggleDraft}
							aria-expanded={isDraftOpen}
						>
							<MessageSquareText className="size-4" aria-hidden />
							{isDraftOpen
								? ADMIN_REDDIT_COPY.hideDraft
								: ADMIN_REDDIT_COPY.draftReply}
						</Button>

						{href ? (
							<Button type="button" size="sm" variant="outline" asChild>
								<a href={href} target="_blank" rel="noreferrer">
									<ExternalLink className="size-4" aria-hidden />
									{ADMIN_REDDIT_COPY.openPost}
								</a>
							</Button>
						) : null}
					</footer>

					{isDraftOpen ? (
						<div className="mt-4 border-t border-dashed border-hairline pt-4">
							<p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-subtle">
								{ADMIN_REDDIT_COPY.draftSectionLabel}
							</p>
							<RedditDraftReplyPanel post={post} />
						</div>
					) : null}
				</div>
			</div>
		</article>
	)
}
