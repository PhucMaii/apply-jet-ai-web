import { EDGE_FUNCTIONS } from "@/lib/constants"
import { invokeEdgeFunction } from "@/lib/edge-function"
import { env } from "@/lib/env"
import { supabase } from "@/lib/supabase"

export const NEWSLETTER_STATUS = {
	none: "none",
	pending: "pending",
	subscribed: "subscribed",
	unsubscribed: "unsubscribed",
	bounced: "bounced",
	complained: "complained",
} as const
export type NewsletterStatus =
	(typeof NEWSLETTER_STATUS)[keyof typeof NEWSLETTER_STATUS]

export const NEWSLETTER_SOURCE = {
	signup: "signup",
	account: "account",
	banner: "banner",
} as const
export type NewsletterSource =
	(typeof NEWSLETTER_SOURCE)[keyof typeof NEWSLETTER_SOURCE]

const CONSENT_ACTION = {
	subscribe: "subscribe",
	unsubscribe: "unsubscribe",
	closeBanner: "close-banner",
} as const

/** Added to every ApplyJet link in the newsletter. */
const NEWSLETTER_UTM_SOURCE = "newsletter"
const OPT_IN_STORAGE_KEY = "applyjet_newsletter_opt_in"
const OPTED_IN = "yes"

export interface SubscribeResult {
	status: NewsletterStatus
	/** True when a confirmation link was sent to the person's inbox. */
	isEmailSent: boolean
}

async function changeConsent<Result>(
	body: Record<string, unknown>,
): Promise<Result> {
	const result = await invokeEdgeFunction<Result>(
		EDGE_FUNCTIONS.newsletterConsent,
		body,
	)
	if (!result.ok) throw new Error(result.message)
	return result.data
}

export const NEWSLETTER_KICKSTART_STATUS = {
	preparing: "preparing",
	previewSent: "preview-sent",
	stopped: "stopped",
} as const
export type NewsletterKickstartStatus =
	(typeof NEWSLETTER_KICKSTART_STATUS)[keyof typeof NEWSLETTER_KICKSTART_STATUS]

export interface NewsletterKickstartResult {
	campaign: "monday" | "friday"
	sendDate: string
	status: NewsletterKickstartStatus
	issueStatus: string | null
	preparedNow: number
}

const KICKSTART_MAX_STEPS = 160

async function readKickstartError(error: unknown): Promise<string> {
	if (!(error instanceof Error)) return NEWSLETTER_FALLBACK_ERROR
	const context = "context" in error ? error.context : null
	if (!(context instanceof Response)) return error.message
	const body = await context.json().catch(() => null) as {
		error?: unknown
	} | null
	return typeof body?.error === "string" ? body.error : error.message
}

const NEWSLETTER_FALLBACK_ERROR = "Could not start the preview"

/** Asks the server to email the next test preview. Admins only. */
export async function kickstartNewsletterPreview(): Promise<NewsletterKickstartResult> {
	const { data, error } =
		await supabase.functions.invoke<NewsletterKickstartResult>(
			EDGE_FUNCTIONS.newsletterKickstart,
			{
				body: {},
				headers: { "X-Secret-Key": env.xsecretkey },
			},
		)
	if (error || !data) {
		console.error("Something went wrong starting a newsletter preview:", error)
		throw new Error(await readKickstartError(error))
	}
	return data
}

/** Keeps asking until the preview is sent, or the job read is finished. */
export async function kickstartNewsletterPreviewUntilDone(
	onProgress: (result: NewsletterKickstartResult) => void,
): Promise<NewsletterKickstartResult> {
	for (let step = 0; step < KICKSTART_MAX_STEPS; step += 1) {
		const result = await kickstartNewsletterPreview()
		onProgress(result)
		if (result.status !== NEWSLETTER_KICKSTART_STATUS.preparing) return result
	}
	throw new Error("Still reading jobs. Press the button again.")
}

export function subscribeToNewsletter(
	source: NewsletterSource,
): Promise<SubscribeResult> {
	return changeConsent({ action: CONSENT_ACTION.subscribe, source })
}

export function unsubscribeFromNewsletter(): Promise<unknown> {
	return changeConsent({ action: CONSENT_ACTION.unsubscribe })
}

export function closeNewsletterBanner(): Promise<unknown> {
	return changeConsent({ action: CONSENT_ACTION.closeBanner })
}

/** Saves a ticked sign-up box. A failure here must never block sign-up. */
export async function saveSignupOptIn(): Promise<SubscribeResult | null> {
	try {
		return await subscribeToNewsletter(NEWSLETTER_SOURCE.signup)
	} catch (error) {
		console.error("Something went wrong saving the newsletter choice:", error)
		return null
	}
}

/** Keeps the sign-up choice while Google signs the person in. */
export function rememberNewsletterOptIn(isOptedIn: boolean): void {
	if (isOptedIn) {
		sessionStorage.setItem(OPT_IN_STORAGE_KEY, OPTED_IN)
	} else {
		sessionStorage.removeItem(OPT_IN_STORAGE_KEY)
	}
}

/** Reads the choice once, so a later sign-in cannot reuse it. */
export function takeNewsletterOptIn(): boolean {
	const isOptedIn = sessionStorage.getItem(OPT_IN_STORAGE_KEY) === OPTED_IN
	sessionStorage.removeItem(OPT_IN_STORAGE_KEY)
	return isOptedIn
}

export function isNewsletterVisit(search: string): boolean {
	return (
		new URLSearchParams(search).get("utm_source") === NEWSLETTER_UTM_SOURCE
	)
}

export const NEWSLETTER_LINK_ACTION = {
	unsubscribe: "unsubscribe",
	confirm: "confirm",
	stop: "stop",
	feedback: "feedback",
} as const
export type NewsletterLinkAction =
	(typeof NEWSLETTER_LINK_ACTION)[keyof typeof NEWSLETTER_LINK_ACTION]

export type NewsletterAnswer = "yes" | "no"

interface UseLinkInput {
	action: NewsletterLinkAction
	token: string
	answer?: NewsletterAnswer
}

export type UseLinkResult =
	| { result: string; error: null }
	| { result: null; error: "expired" | "invalid" | "failed" }

async function readLinkError(
	response: unknown,
): Promise<"expired" | "invalid" | "failed"> {
	if (!(response instanceof Response)) return "failed"
	const body = await response.json().catch(() => null)
	return body?.error === "expired" || body?.error === "invalid"
		? body.error
		: "failed"
}

/** Carries out a signed link from one of our emails. Works signed out. */
export async function applyNewsletterLink(
	input: UseLinkInput,
): Promise<UseLinkResult> {
	const { data, error } = await supabase.functions.invoke<{ result: string }>(
		EDGE_FUNCTIONS.newsletterLink,
		{ body: input },
	)
	if (error || !data) {
		console.error("Something went wrong using a newsletter link:", error)
		return { result: null, error: await readLinkError(error?.context) }
	}
	return { result: data.result, error: null }
}
