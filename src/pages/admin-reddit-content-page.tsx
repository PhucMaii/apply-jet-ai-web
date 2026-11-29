import { useState } from "react"
import { Loader2, RefreshCw, Sparkles } from "lucide-react"
import toast from "react-hot-toast"
import { MarketingPostCard } from "@/components/admin/outreach/marketing-post-card"
import { useRedditMarketingWeek } from "@/hooks/use-reddit-marketing-week"
import { OUTREACH_COPY } from "@/lib/outreach-dashboard"
import { formatMarketingWeekRange } from "@/lib/reddit-marketing"

export function AdminRedditContentPage() {
	const {
		weekStart,
		week,
		posts,
		loading,
		error,
		ensureGenerated,
		setLocalPost,
	} = useRedditMarketingWeek()
	const [isGenerating, setIsGenerating] = useState(false)

	async function handleGenerate(force: boolean) {
		setIsGenerating(true)
		try {
			const result = await ensureGenerated(force)
			toast.success(
				result.generated
					? force
						? "Week regenerated"
						: "Week ready"
					: "Loaded existing week",
			)
		} catch (generateError) {
			console.error(
				"Something went wrong generating marketing week:",
				generateError,
			)
			toast.error(
				generateError instanceof Error
					? generateError.message
					: "Could not generate week",
			)
		} finally {
			setIsGenerating(false)
		}
	}

	const hasPosts = posts.length > 0
	const weekLabel = formatMarketingWeekRange(weekStart)

	return (
		<div className="space-y-6">
			<header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<h1 className="font-display text-3xl font-semibold tracking-tight">
						{OUTREACH_COPY.contentTitle}
					</h1>
					<p className="mt-1 max-w-2xl text-sm text-[var(--outreach-muted)]">
						{OUTREACH_COPY.contentSubtitle}
					</p>
					<p className="mt-2 text-sm font-medium text-[var(--outreach-ink)]">
						Week of {weekLabel}
						{week?.status ? (
							<span className="ml-2 text-[var(--outreach-muted)]">
								· {week.status}
							</span>
						) : null}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={() => void handleGenerate(false)}
						disabled={isGenerating}
						className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--outreach-accent)] px-4 text-sm font-semibold text-white hover:brightness-105 disabled:opacity-60"
					>
						{isGenerating ? (
							<Loader2 className="size-4 animate-spin" aria-hidden />
						) : (
							<Sparkles className="size-4" aria-hidden />
						)}
						{isGenerating
							? OUTREACH_COPY.contentGenerating
							: hasPosts
								? "Reload / fill gaps"
								: OUTREACH_COPY.contentGenerate}
					</button>
					{hasPosts ? (
						<button
							type="button"
							onClick={() => void handleGenerate(true)}
							disabled={isGenerating}
							className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--outreach-border)] bg-white px-4 text-sm font-medium hover:bg-[var(--outreach-sunken)] disabled:opacity-60"
						>
							<RefreshCw className="size-4" aria-hidden />
							{OUTREACH_COPY.contentRegenerate}
						</button>
					) : null}
				</div>
			</header>

			<p className="rounded-2xl border border-[var(--outreach-border)] bg-[var(--outreach-panel)] px-4 py-3 text-sm text-[var(--outreach-muted)]">
				{OUTREACH_COPY.contentRulesNote}
			</p>

			{error ? (
				<div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
					{error}
				</div>
			) : null}

			{loading && !hasPosts ? (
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

			{!loading && !hasPosts && !error ? (
				<div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--outreach-border)] bg-[var(--outreach-panel)] px-6 py-16 text-center">
					<p className="text-base font-semibold">
						{OUTREACH_COPY.contentEmpty}
					</p>
					<p className="mt-1 max-w-md text-sm text-[var(--outreach-muted)]">
						{OUTREACH_COPY.contentEmptyHint}
					</p>
				</div>
			) : null}

			{hasPosts ? (
				<div className="space-y-4">
					{posts.map((post) => (
						<MarketingPostCard
							key={post.id}
							post={post}
							onUpdated={setLocalPost}
						/>
					))}
				</div>
			) : null}
		</div>
	)
}
