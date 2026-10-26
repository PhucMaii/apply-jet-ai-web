import { useEffect, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Copy, Eraser, RotateCcw, Sparkles } from "lucide-react"
import toast from "react-hot-toast"
import type { RedditPostRow } from "@/hooks/use-reddit-posts"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import {
	OUTREACH_QUERY_KEYS,
	OUTREACH_STALE_MS,
} from "@/lib/outreach-query-keys"
import { redditPostHref } from "@/lib/admin-reddit-copy"
import {
	generateRedditDraftReply,
	getLatestRedditDraftReply,
	markRedditReplyAsReplied,
	redditReplyRowToDraft,
	type RedditDraftReply,
	type RedditReplyRow,
} from "@/lib/reddit-draft-reply"
import { formatRedditPostCategory } from "@/lib/reddit-post-category"
import { cn } from "@/lib/utils"

interface RedditDraftReplyPanelProps {
	post: Pick<
		RedditPostRow,
		"post_id" | "subreddit" | "title" | "selftext" | "url" | "permalink"
	>
	className?: string
	onReplyChanged?: (status?: "draft" | "replied") => void
}

type DraftMeta = Omit<RedditDraftReply, "reply">

function applyDraftMeta(
	draft: RedditDraftReply,
	setDraft: (value: string) => void,
	setDraftMeta: (value: DraftMeta) => void,
) {
	setDraft(draft.reply)
	setDraftMeta({
		postCategory: draft.postCategory,
		isCareerRelated: draft.isCareerRelated,
		shouldReply: draft.shouldReply,
		mentionedApplyJet: draft.mentionedApplyJet,
		reasoningNote: draft.reasoningNote,
	})
}

function applySavedRow(
	saved: RedditReplyRow,
	setDraft: (value: string) => void,
	setDraftMeta: (value: DraftMeta) => void,
	setSavedRow: (value: RedditReplyRow) => void,
) {
	applyDraftMeta(redditReplyRowToDraft(saved), setDraft, setDraftMeta)
	setSavedRow(saved)
}

export function RedditDraftReplyPanel({
	post,
	className,
	onReplyChanged,
}: RedditDraftReplyPanelProps) {
	const queryClient = useQueryClient()
	const [draft, setDraft] = useState("")
	const [draftMeta, setDraftMeta] = useState<DraftMeta | null>(null)
	const [savedRow, setSavedRow] = useState<RedditReplyRow | null>(null)
	const [isMentionAllowed, setIsMentionAllowed] = useState(true)
	const [isGenerating, setIsGenerating] = useState(false)
	const [isCopying, setIsCopying] = useState(false)
	const [hasHydrated, setHasHydrated] = useState(false)

	const mentionToggleId = `allow-mention-${post.post_id}`
	const replyStatus = savedRow?.status ?? null

	const savedQuery = useQuery({
		queryKey: OUTREACH_QUERY_KEYS.draft(post.post_id),
		queryFn: () => getLatestRedditDraftReply(post.post_id),
		staleTime: OUTREACH_STALE_MS,
		gcTime: OUTREACH_STALE_MS * 2,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		placeholderData: (previous) => previous,
	})

	useEffect(() => {
		if (!savedQuery.isSuccess) return
		const saved = savedQuery.data
		if (saved) {
			applySavedRow(saved, setDraft, setDraftMeta, setSavedRow)
		} else if (!hasHydrated) {
			setDraft("")
			setDraftMeta(null)
			setSavedRow(null)
		}
		setHasHydrated(true)
	}, [savedQuery.isSuccess, savedQuery.data, hasHydrated])

	async function handleGenerate() {
		setIsGenerating(true)
		try {
			const { draft, saved } = await generateRedditDraftReply(post, {
				allowProductMention: isMentionAllowed,
				allowLinks: false,
			})
			applyDraftMeta(draft, setDraft, setDraftMeta)
			setSavedRow(saved)
			queryClient.setQueryData(OUTREACH_QUERY_KEYS.draft(post.post_id), saved)
			queryClient.setQueryData<RedditPostRow[]>(
				OUTREACH_QUERY_KEYS.posts,
				(previous) =>
					(previous ?? []).map((row) =>
						row.post_id === post.post_id
							? { ...row, post_category: draft.postCategory }
							: row,
					),
			)
			toast.success(OUTREACH_COPY.draftSaved)
			onReplyChanged?.("draft")
		} catch (error) {
			console.error("Something went wrong generating draft reply:", error)
			toast.error(OUTREACH_COPY.generateFail)
		} finally {
			setIsGenerating(false)
		}
	}

	async function handleCopy() {
		if (!draft.trim()) return
		setIsCopying(true)
		try {
			await navigator.clipboard.writeText(draft)

			if (savedRow?.id && savedRow.status !== "replied") {
				try {
					const updated = await markRedditReplyAsReplied(savedRow.id)
					setSavedRow(updated)
					queryClient.setQueryData(
						OUTREACH_QUERY_KEYS.draft(post.post_id),
						updated,
					)
					onReplyChanged?.("replied")
					toast.success(OUTREACH_COPY.copied)
				} catch (error) {
					console.error(
						"Something went wrong marking reply as replied:",
						error,
					)
					toast.error(OUTREACH_COPY.markRepliedFail)
				}
			} else {
				toast.success(OUTREACH_COPY.copy)
			}
		} catch (error) {
			console.error("Something went wrong copying draft:", error)
			toast.error("Could not copy draft")
		} finally {
			setIsCopying(false)
			const redditHref = redditPostHref(post.url, post.permalink)
			if (redditHref) {
				window.open(redditHref, "_blank", "noopener,noreferrer")
			}
		}
	}

	function handleClear() {
		setDraft("")
		setDraftMeta(null)
		setSavedRow(null)
	}

	const hasDraft = Boolean(draft.trim())
	const isLoadingSaved = savedQuery.isLoading && !hasHydrated

	return (
		<section
			className={cn(
				"overflow-hidden rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)]",
				className,
			)}
			aria-label={OUTREACH_COPY.draftWorkspace}
		>
			<div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--outreach-border)] px-4 py-3">
				<div className="flex items-center gap-2">
					<span className="text-sm font-semibold">
						{OUTREACH_COPY.draftWorkspace}
					</span>
					{replyStatus === "replied" ? (
						<span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
							{OUTREACH_COPY.statusReplied}
						</span>
					) : replyStatus === "draft" ? (
						<span className="rounded-full bg-[var(--outreach-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--outreach-accent-ink)]">
							{OUTREACH_COPY.statusDraft}
						</span>
					) : null}
				</div>
				<p className="text-xs text-[var(--outreach-muted)]">
					{OUTREACH_COPY.saveHint}
				</p>
			</div>

			<div className="grid gap-0 lg:grid-cols-[15rem_minmax(0,1fr)]">
				<aside className="space-y-4 border-b border-[var(--outreach-border)] p-4 lg:border-b-0 lg:border-r">
					<div>
						<p className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
							Platform
						</p>
						<p className="mt-1 text-sm font-semibold">Reddit</p>
					</div>
					<div>
						<p className="text-[11px] font-medium uppercase tracking-wide text-[var(--outreach-muted)]">
							Community
						</p>
						<p className="mt-1 text-sm font-semibold">r/{post.subreddit}</p>
					</div>
					<label
						htmlFor={mentionToggleId}
						className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-[var(--outreach-sunken)] p-3"
					>
						<input
							id={mentionToggleId}
							type="checkbox"
							checked={isMentionAllowed}
							onChange={(event) => setIsMentionAllowed(event.target.checked)}
							className="mt-0.5 size-4 rounded border-[var(--outreach-border)] accent-[var(--outreach-accent)]"
						/>
						<span className="text-xs font-medium leading-snug">
							{OUTREACH_COPY.allowMention}
						</span>
					</label>
					<button
						type="button"
						onClick={() => void handleGenerate()}
						disabled={isGenerating || isLoadingSaved}
						className={cn(
							"inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition-[filter,transform]",
							"bg-[var(--outreach-accent)] hover:brightness-105 active:scale-[0.98]",
							"disabled:pointer-events-none disabled:opacity-60",
						)}
					>
						{isGenerating ? (
							<span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
						) : hasDraft ? (
							<RotateCcw className="size-4" aria-hidden />
						) : (
							<Sparkles className="size-4" aria-hidden />
						)}
						{isGenerating
							? OUTREACH_COPY.generating
							: hasDraft
								? OUTREACH_COPY.regenerate
								: OUTREACH_COPY.generate}
					</button>
				</aside>

				<div className="p-4">
					<textarea
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						placeholder={
							isLoadingSaved
								? OUTREACH_COPY.loading
								: "Your draft reply will appear here…"
						}
						className={cn(
							"min-h-[180px] w-full resize-y rounded-xl border border-[var(--outreach-border)] bg-white px-3.5 py-3 text-sm leading-relaxed",
							"text-[var(--outreach-ink)] placeholder:text-[var(--outreach-muted)]",
							"outline-none focus:border-[var(--outreach-accent)] focus:ring-4 focus:ring-[var(--outreach-accent)]/15",
							isGenerating && "animate-pulse",
						)}
						disabled={isGenerating || isLoadingSaved}
						aria-label={OUTREACH_COPY.draftWorkspace}
					/>

					{draftMeta ? (
						<div className="mt-3 rounded-xl border border-[var(--outreach-border)] bg-[var(--outreach-sunken)]/70 px-3.5 py-3">
							<div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
								<span className="rounded-full bg-white px-2 py-0.5 text-[var(--outreach-muted)]">
									{formatRedditPostCategory(draftMeta.postCategory) ??
										draftMeta.postCategory}
								</span>
								{!draftMeta.shouldReply ? (
									<span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700">
										{OUTREACH_COPY.skipReply}
									</span>
								) : null}
								{draftMeta.mentionedApplyJet ? (
									<span className="rounded-full bg-[var(--outreach-accent-soft)] px-2 py-0.5 text-[var(--outreach-accent-ink)]">
										Mentions product
									</span>
								) : null}
								{!draftMeta.isCareerRelated ? (
									<span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
										Off-topic
									</span>
								) : null}
							</div>
							<p className="mt-2 text-xs leading-relaxed text-[var(--outreach-muted)]">
								<span className="font-semibold text-[var(--outreach-ink)]">
									{OUTREACH_COPY.why}:
								</span>{" "}
								{draftMeta.reasoningNote}
							</p>
						</div>
					) : null}

					<div className="mt-3 flex flex-wrap gap-2">
						<button
							type="button"
							onClick={() => void handleCopy()}
							disabled={!hasDraft || isCopying}
							className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--outreach-ink)] px-3.5 text-sm font-semibold text-white disabled:opacity-50"
						>
							<Copy className="size-3.5" aria-hidden />
							{OUTREACH_COPY.copy}
						</button>
						<button
							type="button"
							onClick={handleClear}
							disabled={!draft && !draftMeta}
							className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--outreach-border)] bg-white px-3.5 text-sm font-medium text-[var(--outreach-muted)] hover:bg-[var(--outreach-sunken)] disabled:opacity-50"
						>
							<Eraser className="size-3.5" aria-hidden />
							{OUTREACH_COPY.clear}
						</button>
					</div>
				</div>
			</div>
		</section>
	)
}
