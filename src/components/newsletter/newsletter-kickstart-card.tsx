import { Loader2 } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { useIsAdmin } from "@/hooks/use-is-admin"
import {
	kickstartNewsletterPreviewUntilDone,
	NEWSLETTER_KICKSTART_STATUS,
	type NewsletterKickstartResult,
} from "@/lib/newsletter"
import { NEWSLETTER_COPY } from "@/lib/newsletter-copy"

const RESULT_COPY: Record<NewsletterKickstartResult["status"], string> = {
	[NEWSLETTER_KICKSTART_STATUS.preparing]: NEWSLETTER_COPY.kickstartAgain,
	[NEWSLETTER_KICKSTART_STATUS.previewSent]: NEWSLETTER_COPY.kickstartSent,
	[NEWSLETTER_KICKSTART_STATUS.stopped]: NEWSLETTER_COPY.kickstartStopped,
}

/** Lets an admin email themselves the next test preview. Hidden from everyone else. */
export function NewsletterKickstartCard() {
	const { isAdmin, isLoading } = useIsAdmin()
	const [isWorking, setIsWorking] = useState(false)
	const [result, setResult] = useState<NewsletterKickstartResult | null>(null)

	if (isLoading || !isAdmin) return null

	const handleKickstart = async () => {
		setIsWorking(true)
		try {
			const next = await kickstartNewsletterPreviewUntilDone(setResult)
			toast.success(RESULT_COPY[next.status])
		} catch (error) {
			console.error("Something went wrong starting a newsletter preview:", error)
			toast.error(
				error instanceof Error ? error.message : NEWSLETTER_COPY.kickstartError,
			)
		} finally {
			setIsWorking(false)
		}
	}

	return (
		<Card variant="solid">
			<CardHeader>
				<CardTitle>{NEWSLETTER_COPY.kickstartTitle}</CardTitle>
				<CardDescription className="max-w-xl leading-relaxed text-ink-muted">
					{NEWSLETTER_COPY.kickstartDescription}
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				{result ? (
					<p className="text-sm font-medium text-ink" role="status">
						{RESULT_COPY[result.status]}{" "}
						{result.campaign === "friday" ? "Friday" : "Monday"} issue for{" "}
						{result.sendDate}.
					</p>
				) : null}
				<Button
					type="button"
					disabled={isWorking}
					onClick={() => void handleKickstart()}
				>
					{isWorking ? (
						<Loader2 className="animate-spin" aria-hidden />
					) : null}
					{isWorking
						? NEWSLETTER_COPY.kickstartWorking
						: NEWSLETTER_COPY.kickstartButton}
				</Button>
			</CardContent>
		</Card>
	)
}
