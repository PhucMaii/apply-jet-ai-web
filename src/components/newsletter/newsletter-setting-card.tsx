import { Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useNewsletter } from "@/hooks/use-newsletter"
import {
	NEWSLETTER_SOURCE,
	NEWSLETTER_STATUS,
	type NewsletterStatus,
} from "@/lib/newsletter"
import {
	describeSubscribeResult,
	NEWSLETTER_COPY,
	NEWSLETTER_STATUS_COPY,
} from "@/lib/newsletter-copy"

/** What the "yes" button says, or null when saying yes is not possible. */
const ACCEPT_LABEL: Record<NewsletterStatus, string | null> = {
	[NEWSLETTER_STATUS.none]: NEWSLETTER_COPY.turnOn,
	[NEWSLETTER_STATUS.unsubscribed]: NEWSLETTER_COPY.turnOn,
	[NEWSLETTER_STATUS.pending]: NEWSLETTER_COPY.resend,
	[NEWSLETTER_STATUS.subscribed]: null,
	[NEWSLETTER_STATUS.bounced]: null,
	[NEWSLETTER_STATUS.complained]: null,
}

/** Turns the Monday and Friday emails on or off. */
export function NewsletterSettingCard() {
	const { data, isLoading, subscribe, unsubscribe } = useNewsletter()
	const isBusy = subscribe.isPending || unsubscribe.isPending
	const status = data?.status
	const acceptLabel = status ? ACCEPT_LABEL[status] : null
	const canTurnOff =
		status === NEWSLETTER_STATUS.subscribed ||
		status === NEWSLETTER_STATUS.pending

	const handleTurnOn = async () => {
		try {
			const result = await subscribe.mutateAsync(NEWSLETTER_SOURCE.account)
			toast.success(describeSubscribeResult(result))
		} catch (error) {
			console.error("Something went wrong turning on emails:", error)
			toast.error(NEWSLETTER_COPY.saveError)
		}
	}

	const handleTurnOff = async () => {
		try {
			await unsubscribe.mutateAsync()
			toast.success(NEWSLETTER_COPY.turnedOff)
		} catch (error) {
			console.error("Something went wrong turning off emails:", error)
			toast.error(NEWSLETTER_COPY.saveError)
		}
	}

	return (
		<Card variant="solid">
			<CardHeader>
				<CardTitle>{NEWSLETTER_COPY.settingTitle}</CardTitle>
				<CardDescription className="max-w-xl leading-relaxed text-ink-muted">
					{NEWSLETTER_COPY.settingDescription}
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				{isLoading ? (
					<Skeleton className="h-5 w-56" />
				) : (
					<p className="max-w-xl text-sm font-medium text-ink" role="status">
						{status ? NEWSLETTER_STATUS_COPY[status] : NEWSLETTER_COPY.loadError}
					</p>
				)}
				<div className="flex flex-wrap gap-3">
					{acceptLabel ? (
						<Button
							type="button"
							disabled={isBusy}
							onClick={() => void handleTurnOn()}
						>
							{subscribe.isPending ? (
								<Loader2 className="animate-spin" aria-hidden />
							) : null}
							{acceptLabel}
						</Button>
					) : null}
					{canTurnOff ? (
						<Button
							type="button"
							variant="outline"
							disabled={isBusy}
							onClick={() => void handleTurnOff()}
						>
							{unsubscribe.isPending ? (
								<Loader2 className="animate-spin" aria-hidden />
							) : null}
							{NEWSLETTER_COPY.turnOff}
						</Button>
					) : null}
				</div>
			</CardContent>
		</Card>
	)
}
