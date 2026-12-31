import { useState } from "react"
import { Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { NewsletterKickstartCard } from "@/components/newsletter/newsletter-kickstart-card"
import { NewsletterSettingCard } from "@/components/newsletter/newsletter-setting-card"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import ConfirmModal from "@/components/ui/confirm-modal"
import { Skeleton } from "@/components/ui/skeleton"
import { useJobHistory, type JobHistoryCounts } from "@/hooks/use-job-history"
import { ROUTES } from "@/lib/constants"

const COPY = {
	title: "Job search history",
	description:
		"We save the jobs you search for, open and apply to, so we can suggest ones that fit you. We delete them after 90 days.",
	empty: "Nothing saved yet.",
	loadError: "Could not load your history. Please refresh the page.",
	clear: "Clear my history",
	confirmTitle: "Clear your job search history?",
	confirmMessage:
		"This removes your saved searches and job clicks. Your applications stay.",
	cleared: "History cleared",
	privacyLink: "Read the privacy policy",
} as const

function plural(count: number, noun: string, nouns: string): string {
	return `${count} ${count === 1 ? noun : nouns}`
}

function historySummary({ searches, jobs }: JobHistoryCounts): string {
	if (searches + jobs === 0) return COPY.empty
	return `${plural(searches, "search", "searches")} and ${plural(jobs, "job click", "job clicks")} saved.`
}

/** Lets a user see how much job activity is saved, and clear it. */
function JobHistoryCard() {
	const { data: counts, isLoading, clearHistory } = useJobHistory()
	const [isConfirmOpen, setIsConfirmOpen] = useState(false)
	const isEmpty = !counts || counts.searches + counts.jobs === 0

	return (
		<Card variant="solid">
			<CardHeader>
				<CardTitle>{COPY.title}</CardTitle>
				<CardDescription className="max-w-xl leading-relaxed text-ink-muted">
					{COPY.description}
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				{isLoading ? (
					<Skeleton className="h-5 w-56" />
				) : (
					<p className="text-sm font-medium text-ink" role="status">
						{counts ? historySummary(counts) : COPY.loadError}
					</p>
				)}
				<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
					<Button
						type="button"
						variant="outline"
						disabled={isEmpty}
						onClick={() => setIsConfirmOpen(true)}
					>
						<Trash2 aria-hidden />
						{COPY.clear}
					</Button>
					<Link
						to={ROUTES.privacy}
						className="text-sm font-medium text-brand hover:text-brand-hover"
					>
						{COPY.privacyLink}
					</Link>
				</div>
			</CardContent>

			<ConfirmModal
				isOpen={isConfirmOpen}
				onClose={() => setIsConfirmOpen(false)}
				onConfirm={clearHistory}
				title={COPY.confirmTitle}
				message={COPY.confirmMessage}
				successMessage={COPY.cleared}
			/>
		</Card>
	)
}

/** Email choices and saved job activity, in one place. */
export function ProfilePrivacyPanel() {
	return (
		<div className="space-y-6">
			<NewsletterSettingCard />
			<NewsletterKickstartCard />
			<JobHistoryCard />
		</div>
	)
}
