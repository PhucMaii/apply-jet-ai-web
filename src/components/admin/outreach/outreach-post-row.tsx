import { useState } from "react"
import {
	ChevronDown,
	ChevronUp,
	ExternalLink,
	MessageSquareText,
} from "lucide-react"
import { formatDistanceToNowStrict } from "date-fns"
import { RedditDraftReplyPanel } from "@/components/admin/reddit/reddit-draft-reply-panel"
import type { RedditReplyStatus } from "@/hooks/use-reddit-reply-statuses"
import type { RedditPostRow } from "@/hooks/use-reddit-posts"
import { redditPostHref } from "@/lib/admin-reddit-copy"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import { formatRedditPostCategory } from "@/lib/reddit-post-category"
import { cn } from "@/lib/utils"

interface OutreachPostRowProps {
	post: RedditPostRow
	replyStatus: RedditReplyStatus | null
	isDraftOpen: boolean
	onToggleDraft: () => void
	onReplyChanged: (status?: RedditReplyStatus) => void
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

function StatusPill({ status }: { status: RedditReplyStatus | null }) {
	if (!status) {
		return (
			<span className="rounded-full bg-[var(--outreach-sunken)] px-2.5 py-1 text-[11px] font-medium text-[var(--outreach-muted)]">
				{OUTREACH_COPY.statusNone}
			</span>
		)
	}
	if (status === "replied") {
		return (
			<span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
				{OUTREACH_COPY.statusReplied}
			</span>
		)
	}
	return (
		<span className="rounded-full bg-[var(--outreach-accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--outreach-accent-ink)]">
			{OUTREACH_COPY.statusDraft}
		</span>
	)
}

export function OutreachPostRow({
	post,
	replyStatus,
	isDraftOpen,
	onToggleDraft,
	onReplyChanged,
}: OutreachPostRowProps) {
	const [isBodyExpanded, setIsBodyExpanded] = useState(false)
	const href = redditPostHref(post.url, post.permalink)
	const body = post.selftext?.trim() ?? ""
	const hasLongBody = body.length > 220
	const categoryLabel = formatRedditPostCategory(post.post_category)

	return (
		<article
			className={cn(
				"rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)]",
				"shadow-[var(--outreach-shadow)] transition-shadow",
				isDraftOpen && "ring-1 ring-[var(--outreach-accent)]/25",
			)}
		>
			<div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:gap-6 sm:p-5">
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-2">
						<span className="rounded-full bg-[var(--outreach-sunken)] px-2.5 py-1 text-xs font-semibold">
							r/{post.subreddit}
						</span>
						{categoryLabel ? (
							<span className="rounded-full bg-[var(--outreach-accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--outreach-accent-ink)]">
								{categoryLabel}
							</span>
						) : null}
						<span className="text-xs text-[var(--outreach-muted)]">
							u/{post.author ?? "unknown"}
						</span>
						<span className="text-xs text-[var(--outreach-muted)]">
							{formatRelativeTime(post.created_at, post.created_utc)}
						</span>
						<div className="ml-auto">
							<StatusPill status={replyStatus} />
						</div>
					</div>

					<h3 className="mt-2 text-base font-semibold leading-snug tracking-tight sm:text-lg">
						{href ? (
							<a
								href={href}
								target="_blank"
								rel="noreferrer"
								className="hover:text-[var(--outreach-accent-ink)] hover:underline"
							>
								{post.title}
							</a>
						) : (
							post.title
						)}
					</h3>

					{body ? (
						<div className="mt-2">
							<p
								className={cn(
									"text-sm leading-relaxed text-[var(--outreach-muted)]",
									!isBodyExpanded && hasLongBody && "line-clamp-3",
								)}
							>
								{body}
							</p>
							{hasLongBody ? (
								<button
									type="button"
									className="mt-1 text-xs font-semibold text-[var(--outreach-accent-ink)] hover:underline"
									onClick={() => setIsBodyExpanded((open) => !open)}
								>
									{isBodyExpanded ? (
										<span className="inline-flex items-center gap-1">
											Show less <ChevronUp className="size-3.5" />
										</span>
									) : (
										<span className="inline-flex items-center gap-1">
											Read more <ChevronDown className="size-3.5" />
										</span>
									)}
								</button>
							) : null}
						</div>
					) : null}

					<div className="mt-4 flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={onToggleDraft}
							className={cn(
								"inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors",
								isDraftOpen
									? "bg-[var(--outreach-sunken)] text-[var(--outreach-ink)]"
									: "bg-[var(--outreach-accent)] text-white hover:brightness-105",
							)}
							aria-expanded={isDraftOpen}
						>
							<MessageSquareText className="size-4" aria-hidden />
							{isDraftOpen
								? OUTREACH_COPY.hideDraft
								: OUTREACH_COPY.draftAction}
						</button>
						{href ? (
							<a
								href={href}
								target="_blank"
								rel="noreferrer"
								className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--outreach-border)] bg-white px-3.5 text-sm font-medium text-[var(--outreach-ink)] hover:bg-[var(--outreach-sunken)]"
							>
								<ExternalLink className="size-3.5" aria-hidden />
								{OUTREACH_COPY.openReddit}
							</a>
						) : null}
					</div>
				</div>

				<dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-3 border-t border-[var(--outreach-border)] pt-4 text-sm sm:w-44 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
					<div>
						<dt className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.score}
						</dt>
						<dd className="mt-0.5 font-semibold tabular-nums">
							{post.score.toLocaleString()}
						</dd>
					</div>
					<div>
						<dt className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.comments}
						</dt>
						<dd className="mt-0.5 font-semibold tabular-nums">
							{post.num_comments.toLocaleString()}
						</dd>
					</div>
					<div className="col-span-2">
						<dt className="text-xs text-[var(--outreach-muted)]">
							{OUTREACH_COPY.posted}
						</dt>
						<dd className="mt-0.5 text-[var(--outreach-ink)]">
							{formatRelativeTime(post.created_at, post.created_utc)}
						</dd>
					</div>
				</dl>
			</div>

			{isDraftOpen ? (
				<div className="border-t border-[var(--outreach-border)] bg-[var(--outreach-sunken)]/50 px-4 py-4 sm:px-5">
					<RedditDraftReplyPanel
						post={post}
						onReplyChanged={onReplyChanged}
					/>
				</div>
			) : null}
		</article>
	)
}
