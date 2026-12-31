import { callRpc, type ServiceClient } from "./client.ts"
import type { NewsletterConfig } from "./config.ts"
import { SEND_OUTCOME, sendEmail } from "./mailgun.ts"
import { renderActionEmail } from "./templates.ts"
import { LINK_ACTION, signLink } from "./tokens.ts"

const CONFIRM_LINK_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000

const COPY = {
	subject: "Confirm your ApplyJet emails",
	preview: "One click and you're in.",
	button: "Yes, send me the emails",
	body:
		"You asked for ApplyJet emails on Monday and Friday. Press the button to confirm this is your address. If you didn't ask, ignore this email and nothing will be sent.",
} as const

export interface ConfirmationTarget {
	userId: string
	email: string
}

/** Test mode may only write to the test address, confirmations included. */
export function canEmail(config: NewsletterConfig, email: string): boolean {
	const isTestAddress = config.testEmail !== "" &&
		email.toLowerCase() === config.testEmail.toLowerCase()
	return config.mailingAddress !== "" && (config.isLive || isTestAddress)
}

/** Sends the confirmation link once. Returns whether an email went out. */
export async function sendConfirmation(
	supabase: ServiceClient,
	config: NewsletterConfig,
	{ userId, email }: ConfirmationTarget,
	fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
	if (!canEmail(config, email)) return false
	const isClaimed = await callRpc<boolean>(
		supabase,
		"newsletter_claim_confirmation",
		{ p_user_id: userId },
	)
	// Someone who asked twice already has a recent link in their inbox.
	if (!isClaimed) return true

	const token = await signLink(
		{
			action: LINK_ACTION.confirm,
			id: userId,
			email,
			expiresAt: Date.now() + CONFIRM_LINK_DAYS * DAY_MS,
		},
		config.signingSecret,
	)
	const result = await sendEmail(
		{
			...renderActionEmail({
				subject: COPY.subject,
				preview: COPY.preview,
				bodyHtml: `<p style="font-size:16px;line-height:1.6;">${COPY.body}</p>`,
				bodyText: COPY.body,
				link: {
					label: COPY.button,
					url: `${config.siteOrigin}/newsletter/confirm?token=${token}`,
				},
				mailingAddress: config.mailingAddress,
			}),
			to: email,
			tag: "newsletter-confirm",
		},
		config,
		fetchImpl,
	)
	if (result.outcome === SEND_OUTCOME.sent) return true

	console.error("Something went wrong sending a confirmation:", result.error)
	if (result.outcome !== SEND_OUTCOME.unknown) {
		const { error } = await supabase
			.from("newsletter_subscribers")
			.update({ confirm_sent_at: null })
			.eq("user_id", userId)
		if (error) throw error
	}
	return false
}
