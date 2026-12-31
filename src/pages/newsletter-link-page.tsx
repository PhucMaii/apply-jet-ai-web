import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { AuthFormCard } from "@/components/auth/auth-form-card"
import { MarketingPageShell } from "@/components/layout/marketing-page-shell"
import { SiteHeader } from "@/components/layout/site-header"
import { Button } from "@/components/ui/button"
import { APP_NAME, ROUTES } from "@/lib/constants"
import {
	applyNewsletterLink,
	NEWSLETTER_LINK_ACTION,
	type NewsletterAnswer,
	type NewsletterLinkAction,
} from "@/lib/newsletter"
import {
	NEWSLETTER_LINK_COPY,
	NEWSLETTER_LINK_ERROR_COPY,
	NEWSLETTER_LINK_NOTICE,
	NEWSLETTER_LINK_RESULT,
} from "@/lib/newsletter-copy"
import { useDocumentMeta } from "@/lib/use-document-meta"
import { cn } from "@/lib/utils"

const ANSWERS: readonly { value: NewsletterAnswer; label: string }[] = [
	{ value: "yes", label: "Yes" },
	{ value: "no", label: "Not really" },
]
const EYEBROW = "ApplyJet emails"
const PROFILE_LINK_LABEL = "Open my profile"

interface NewsletterLinkPageProps {
	action: NewsletterLinkAction
}

/** Some links work but have nothing left to do. Says so instead of "done". */
function getNotice(
	action: NewsletterLinkAction,
	result: string,
): string | null {
	if (result === NEWSLETTER_LINK_RESULT.notPending) {
		return NEWSLETTER_LINK_NOTICE.notPending
	}
	return action === NEWSLETTER_LINK_ACTION.stop &&
		result !== NEWSLETTER_LINK_RESULT.stopped
		? NEWSLETTER_LINK_NOTICE.tooLateToStop
		: null
}

/**
 * Opened from an email. Nothing happens until the button is pressed, because
 * email scanners open every link they find.
 */
export function NewsletterLinkPage({ action }: NewsletterLinkPageProps) {
	const [searchParams] = useSearchParams()
	const token = searchParams.get("token") ?? ""
	const copy = NEWSLETTER_LINK_COPY[action]
	const isFeedback = action === NEWSLETTER_LINK_ACTION.feedback

	const [answer, setAnswer] = useState<NewsletterAnswer>(
		searchParams.get("answer") === "no" ? "no" : "yes",
	)
	const [isPending, setIsPending] = useState(false)
	const [isDone, setIsDone] = useState(false)
	const [message, setMessage] = useState<string | null>(
		token ? null : NEWSLETTER_LINK_ERROR_COPY.invalid,
	)
	useDocumentMeta({
		title: `${copy.title} | ${APP_NAME}`,
		description: copy.description,
	})

	const handleConfirm = async () => {
		setIsPending(true)
		setMessage(null)
		try {
			const { result, error } = await applyNewsletterLink({
				action,
				token,
				...(isFeedback ? { answer } : {}),
			})
			const problem = error
				? NEWSLETTER_LINK_ERROR_COPY[error]
				: getNotice(action, result)
			setMessage(problem)
			setIsDone(!problem)
		} catch (error) {
			console.error("Something went wrong using a newsletter link:", error)
			setMessage(NEWSLETTER_LINK_ERROR_COPY.failed)
		} finally {
			setIsPending(false)
		}
	}

	return (
		<MarketingPageShell>
			<SiteHeader />
			<main className="mx-auto max-w-md px-4 py-16 sm:py-24">
				<AuthFormCard
					eyebrow={EYEBROW}
					title={isDone ? copy.doneTitle : copy.title}
					description={isDone ? copy.doneDescription : copy.description}
				>
					{isFeedback && !isDone ? (
						<fieldset className="mt-6 grid grid-cols-2 gap-3">
							<legend className="sr-only">{copy.title}</legend>
							{ANSWERS.map(({ value, label }) => (
								<label
									key={value}
									className={cn(
										"flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors",
										"has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-landing-primary",
										answer === value
											? "border-landing-primary bg-landing-primary/5 text-landing-primary"
											: "border-landing-border text-landing-ink hover:border-landing-muted",
									)}
								>
									<input
										type="radio"
										name="answer"
										value={value}
										checked={answer === value}
										onChange={() => setAnswer(value)}
										className="sr-only"
									/>
									{label}
								</label>
							))}
						</fieldset>
					) : null}

					<div className="mt-6" aria-live="polite">
						{message ? (
							<p className="mb-4 text-sm leading-relaxed text-landing-ink">
								{message}
							</p>
						) : null}
						{isDone ? (
							<Button asChild variant="secondary" surface="light" className="w-full">
								<Link to={ROUTES.profile}>{PROFILE_LINK_LABEL}</Link>
							</Button>
						) : (
							<Button
								type="button"
								surface="light"
								className="w-full gap-2 bg-landing-primary text-white hover:bg-landing-primary-hover"
								disabled={isPending || !token}
								onClick={() => void handleConfirm()}
							>
								{isPending ? (
									<Loader2 className="size-4 animate-spin" aria-hidden />
								) : null}
								{copy.button}
							</Button>
						)}
					</div>
				</AuthFormCard>
			</main>
		</MarketingPageShell>
	)
}
