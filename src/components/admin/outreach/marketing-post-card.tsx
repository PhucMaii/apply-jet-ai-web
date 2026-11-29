import { useEffect, useState } from "react"
import { Check, Copy, ExternalLink, Save } from "lucide-react"
import toast from "react-hot-toast"
import {
	markMarketingPostPosted,
	updateMarketingPost,
	type RedditMarketingPostRow,
	type RedditMarketingSlot,
	REDDIT_MARKETING_SLOT_META,
} from "@/lib/reddit-marketing"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import { cn } from "@/lib/utils"

interface MarketingPostCardProps {
	post: RedditMarketingPostRow
	onUpdated: (post: RedditMarketingPostRow) => void
}

async function copyText(label: string, value: string) {
	await navigator.clipboard.writeText(value)
	toast.success(`${OUTREACH_COPY.contentCopied}: ${label}`)
}

export function MarketingPostCard({ post, onUpdated }: MarketingPostCardProps) {
	const slot = post.slot as RedditMarketingSlot
	const meta = REDDIT_MARKETING_SLOT_META[slot]
	const [title, setTitle] = useState(post.title)
	const [body, setBody] = useState(post.body)
	const [subreddit, setSubreddit] = useState(post.subreddit)
	const [permalink, setPermalink] = useState(post.permalink ?? "")
	const [isSaving, setIsSaving] = useState(false)
	const [isMarking, setIsMarking] = useState(false)

	useEffect(() => {
		setTitle(post.title)
		setBody(post.body)
		setSubreddit(post.subreddit)
		setPermalink(post.permalink ?? "")
	}, [post.id, post.title, post.body, post.subreddit, post.permalink])

	const isPosted = post.status === "posted"
	const isReady = post.status === "ready"
	const needsEdit = post.status === "needs_edit"

	async function handleSave() {
		setIsSaving(true)
		try {
			const updated = await updateMarketingPost(post.id, {
				title: title.trim(),
				body: body.trim(),
				subreddit: subreddit.trim().replace(/^\/?r\//i, ""),
				status: needsEdit ? "ready" : post.status,
			})
			onUpdated(updated)
			toast.success(OUTREACH_COPY.contentSaved)
		} catch (error) {
			console.error("Something went wrong saving marketing post:", error)
			toast.error("Could not save post")
		} finally {
			setIsSaving(false)
		}
	}

	async function handleMarkPosted() {
		setIsMarking(true)
		try {
			const updated = await markMarketingPostPosted(
				post.id,
				permalink.trim() || undefined,
			)
			onUpdated(updated)
			toast.success(OUTREACH_COPY.contentMarkPosted)
		} catch (error) {
			console.error("Something went wrong marking marketing post:", error)
			toast.error("Could not mark as posted")
		} finally {
			setIsMarking(false)
		}
	}

	return (
		<article
			className={cn(
				"rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)]",
				"shadow-[var(--outreach-shadow)]",
			)}
		>
			<header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--outreach-border)] px-4 py-3 sm:px-5">
				<div className="min-w-0">
					<div className="flex flex-wrap items-center gap-2">
						<h2 className="text-base font-semibold tracking-tight">
							{meta?.label ?? post.slot}
						</h2>
						<span
							className={cn(
								"rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
								isPosted && "bg-emerald-50 text-emerald-700",
								isReady && "bg-[var(--outreach-accent-soft)] text-[var(--outreach-accent-ink)]",
								needsEdit && "bg-amber-50 text-amber-800",
								post.status === "planned" &&
									"bg-[var(--outreach-sunken)] text-[var(--outreach-muted)]",
							)}
						>
							{post.status.replace("_", " ")}
						</span>
					</div>
					<p className="mt-1 text-xs text-[var(--outreach-muted)]">
						{meta?.blurb}
						{post.theme ? ` · ${post.theme}` : ""}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={() => void copyText("title", title)}
						disabled={!title.trim()}
						className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--outreach-border)] bg-white px-3 text-sm font-medium hover:bg-[var(--outreach-sunken)] disabled:opacity-50"
					>
						<Copy className="size-3.5" aria-hidden />
						{OUTREACH_COPY.contentCopyTitle}
					</button>
					<button
						type="button"
						onClick={() => void copyText("body", body)}
						disabled={!body.trim()}
						className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--outreach-ink)] px-3 text-sm font-semibold text-white disabled:opacity-50"
					>
						<Copy className="size-3.5" aria-hidden />
						{OUTREACH_COPY.contentCopyBody}
					</button>
				</div>
			</header>

			<div className="space-y-4 p-4 sm:p-5">
				<label className="block space-y-1.5">
					<span className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
						Subreddit
					</span>
					<input
						value={subreddit}
						onChange={(event) => setSubreddit(event.target.value)}
						disabled={isPosted}
						className="h-10 w-full rounded-xl border border-[var(--outreach-border)] bg-white px-3 text-sm outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/15 disabled:opacity-60"
					/>
					{post.subreddit_note ? (
						<p className="text-xs text-[var(--outreach-muted)]">
							{post.subreddit_note}
						</p>
					) : null}
				</label>

				<label className="block space-y-1.5">
					<span className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
						Title
					</span>
					<input
						value={title}
						onChange={(event) => setTitle(event.target.value)}
						disabled={isPosted}
						className="h-10 w-full rounded-xl border border-[var(--outreach-border)] bg-white px-3 text-sm font-medium outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/15 disabled:opacity-60"
					/>
				</label>

				<label className="block space-y-1.5">
					<span className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
						Body (paste-ready)
					</span>
					<textarea
						value={body}
						onChange={(event) => setBody(event.target.value)}
						disabled={isPosted}
						rows={12}
						className="w-full resize-y rounded-xl border border-[var(--outreach-border)] bg-white px-3.5 py-3 text-sm leading-relaxed outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/15 disabled:opacity-60"
					/>
				</label>

				{post.quality_note ? (
					<p className="rounded-xl bg-[var(--outreach-sunken)] px-3 py-2 text-xs text-[var(--outreach-muted)]">
						{post.quality_note}
					</p>
				) : null}

				{post.lesson_slug ? (
					<p className="text-[11px] text-[var(--outreach-muted)]">
						Lesson: {post.lesson_slug.replaceAll("_", " ")}
					</p>
				) : null}

				<div className="flex flex-col gap-3 border-t border-[var(--outreach-border)] pt-4 sm:flex-row sm:items-end">
					<label className="min-w-0 flex-1 space-y-1.5">
						<span className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
							{OUTREACH_COPY.contentPermalink}
						</span>
						<input
							value={permalink}
							onChange={(event) => setPermalink(event.target.value)}
							placeholder="https://www.reddit.com/r/..."
							disabled={isPosted}
							className="h-10 w-full rounded-xl border border-[var(--outreach-border)] bg-white px-3 text-sm outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/15 disabled:opacity-60"
						/>
					</label>
					<div className="flex flex-wrap gap-2">
						{!isPosted ? (
							<button
								type="button"
								onClick={() => void handleSave()}
								disabled={isSaving}
								className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--outreach-border)] bg-white px-3.5 text-sm font-medium hover:bg-[var(--outreach-sunken)] disabled:opacity-50"
							>
								<Save className="size-3.5" aria-hidden />
								{OUTREACH_COPY.contentSave}
							</button>
						) : null}
						<button
							type="button"
							onClick={() => void handleMarkPosted()}
							disabled={isPosted || isMarking}
							className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--outreach-accent)] px-3.5 text-sm font-semibold text-white hover:brightness-105 disabled:opacity-50"
						>
							{isPosted ? (
								<Check className="size-3.5" aria-hidden />
							) : (
								<ExternalLink className="size-3.5" aria-hidden />
							)}
							{OUTREACH_COPY.contentMarkPosted}
						</button>
					</div>
				</div>
			</div>
		</article>
	)
}
