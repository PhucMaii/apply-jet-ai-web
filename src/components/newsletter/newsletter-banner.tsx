import { Mail, X } from "lucide-react"
import toast from "react-hot-toast"
import { useLocation } from "react-router-dom"
import { useAuth } from "@/context/auth-context"
import { useNewsletter } from "@/hooks/use-newsletter"
import {
	hasUploadedResume,
	useUserResume,
} from "@/hooks/use-user-resume"
import { ROUTES } from "@/lib/constants"
import { NEWSLETTER_SOURCE, NEWSLETTER_STATUS } from "@/lib/newsletter"
import {
	describeSubscribeResult,
	NEWSLETTER_COPY,
} from "@/lib/newsletter-copy"

/** New people already saw the box at sign-up, so they are not asked at once. */
const MIN_ACCOUNT_AGE_MS = 3 * 24 * 60 * 60 * 1000

function isSettledAccount(createdAt: string | undefined): boolean {
	return (
		createdAt !== undefined &&
		Date.now() - Date.parse(createdAt) > MIN_ACCOUNT_AGE_MS
	)
}

/** Asks existing users once. Closing it is remembered on every device. */
export function NewsletterBanner() {
	const { pathname } = useLocation()
	const { user } = useAuth()
	const { resume } = useUserResume()
	const { data: subscription, subscribe, closeBanner } = useNewsletter()

	const isBusy = subscribe.isPending || closeBanner.isPending
	const shouldShow =
		pathname !== ROUTES.profile &&
		isSettledAccount(user?.created_at) &&
		// The upload reminder uses the same place and matters more.
		hasUploadedResume(resume) &&
		subscription?.status === NEWSLETTER_STATUS.none &&
		!subscription.isBannerClosed &&
		!closeBanner.isSuccess

	if (!shouldShow) return null

	const handleAccept = async () => {
		try {
			const result = await subscribe.mutateAsync(NEWSLETTER_SOURCE.banner)
			toast.success(describeSubscribeResult(result))
		} catch (error) {
			console.error("Something went wrong turning on emails:", error)
			toast.error(NEWSLETTER_COPY.saveError)
		}
	}

	const handleClose = () => {
		closeBanner.mutate(undefined, {
			onError: () => toast.error(NEWSLETTER_COPY.saveError),
		})
	}

	return (
		<section
			aria-label={NEWSLETTER_COPY.bannerTitle}
			className="shrink-0 border-b border-hairline bg-brand-soft px-4 py-2.5 sm:px-6 lg:px-8"
		>
			<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
				<Mail className="size-4 shrink-0 text-brand max-sm:hidden" aria-hidden />
				<p className="min-w-0 flex-1 basis-60 text-sm text-ink">
					<span className="font-semibold">{NEWSLETTER_COPY.bannerTitle}</span>{" "}
					<span className="text-ink-muted">
						{NEWSLETTER_COPY.bannerDescription}
					</span>
				</p>
				<div className="flex items-center gap-4">
					<button
						type="button"
						onClick={() => void handleAccept()}
						disabled={isBusy}
						className="min-h-9 rounded-md text-sm font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-60"
					>
						{NEWSLETTER_COPY.bannerAccept}
					</button>
					<button
						type="button"
						onClick={handleClose}
						disabled={isBusy}
						className="inline-flex min-h-9 items-center gap-1 rounded-md text-sm text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-60"
					>
						<X className="size-3.5" aria-hidden />
						{NEWSLETTER_COPY.bannerClose}
					</button>
				</div>
			</div>
		</section>
	)
}
