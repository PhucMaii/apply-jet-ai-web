import type { NewsletterConfig } from "./config.ts"
import type { RenderedEmail } from "./templates.ts"

const SEND_TIMEOUT_MS = 20_000
const MAX_ERROR_CHARS = 300

export const SEND_OUTCOME = {
	sent: "sent",
	/** Mailgun refused it, so nothing went out. */
	failed: "failed",
	/** Mailgun asked us to slow down. Safe to try again. */
	retry: "retry",
	/** No clear answer. It may have gone out, so it is never sent again. */
	unknown: "unknown",
} as const
export type SendOutcome = (typeof SEND_OUTCOME)[keyof typeof SEND_OUTCOME]

export interface SendResult {
	outcome: SendOutcome
	messageId: string | null
	error: string | null
}

export interface OutgoingEmail extends Pick<RenderedEmail, "subject" | "html" | "text"> {
	to: string
	tag: string
	/** One-click unsubscribe address used by Gmail and Apple Mail. */
	unsubscribeUrl?: string
}

const TOO_MANY_REQUESTS = 429
const SERVER_ERROR = 500

export async function sendEmail(
	email: OutgoingEmail,
	config: NewsletterConfig,
	fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
	const form = new FormData()
	form.set("from", config.from)
	form.set("to", email.to)
	form.set("subject", email.subject)
	form.set("html", email.html)
	form.set("text", email.text)
	form.set("h:Reply-To", config.replyTo)
	form.set("o:tag", email.tag)
	// Rewritten links look like phishing, and our own links carry UTM values.
	form.set("o:tracking", "no")
	if (email.unsubscribeUrl) {
		form.set("h:List-Unsubscribe", `<${email.unsubscribeUrl}>`)
		form.set("h:List-Unsubscribe-Post", "List-Unsubscribe=One-Click")
	}

	try {
		const response = await fetchImpl(
			`https://api.mailgun.net/v3/${config.mailgunDomain}/messages`,
			{
				method: "POST",
				headers: { Authorization: `Basic ${btoa(`api:${config.mailgunApiKey}`)}` },
				body: form,
				signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
			},
		)
		if (response.ok) {
			const { id = null } = await response.json().catch(() => ({}))
			return { outcome: SEND_OUTCOME.sent, messageId: id, error: null }
		}
		const detail = (await response.text()).slice(0, MAX_ERROR_CHARS)
		return {
			outcome: getOutcome(response.status),
			messageId: null,
			error: `Mailgun ${response.status}: ${detail}`,
		}
	} catch (error) {
		return {
			outcome: SEND_OUTCOME.unknown,
			messageId: null,
			error: `No answer from Mailgun: ${String(error).slice(0, MAX_ERROR_CHARS)}`,
		}
	}
}

function getOutcome(status: number): SendOutcome {
	if (status === TOO_MANY_REQUESTS) return SEND_OUTCOME.retry
	return status >= SERVER_ERROR ? SEND_OUTCOME.unknown : SEND_OUTCOME.failed
}

export interface WebhookSignature {
	timestamp: string
	token: string
	signature: string
}

/** Checks that a webhook really came from Mailgun. */
export async function isMailgunSignature(
	{ timestamp, token, signature }: WebhookSignature,
	signingKey: string,
): Promise<boolean> {
	if (!signingKey || !/^[\da-f]{64}$/i.test(signature)) return false
	const encoder = new TextEncoder()
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(signingKey),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["verify"],
	)
	const bytes = Uint8Array.from(
		signature.match(/../g) ?? [],
		(pair) => Number.parseInt(pair, 16),
	)
	return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(timestamp + token))
}

/** The subscriber status an event leads to, or null when it changes nothing. */
export function getSuppression(
	event: string,
	severity: string | undefined,
): "bounced" | "complained" | "unsubscribed" | null {
	if (event === "failed" && severity === "permanent") return "bounced"
	if (event === "complained") return "complained"
	return event === "unsubscribed" ? "unsubscribed" : null
}
