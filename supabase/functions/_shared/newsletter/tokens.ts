/** Signed links, so nobody can unsubscribe or stop a send by guessing an id. */

export const LINK_ACTION = {
	unsubscribe: "unsubscribe",
	confirm: "confirm",
	stop: "stop",
	feedback: "feedback",
} as const
export type LinkAction = (typeof LINK_ACTION)[keyof typeof LINK_ACTION]

export interface LinkClaims {
	action: LinkAction
	/** User id, issue id or delivery id, depending on the action. */
	id: string
	/** The address being confirmed, so a changed address needs a new link. */
	email?: string
	/** Milliseconds since 1970. Unsubscribe links never expire. */
	expiresAt?: number
}

export const LINK_ERROR = { invalid: "invalid", expired: "expired" } as const
export type LinkError = (typeof LINK_ERROR)[keyof typeof LINK_ERROR]

export type LinkResult =
	| { claims: LinkClaims; error: null }
	| { claims: null; error: LinkError }

const MIN_SECRET_LENGTH = 32
const HMAC = { name: "HMAC", hash: "SHA-256" }
const encoder = new TextEncoder()

function toBase64Url(bytes: Uint8Array): string {
	return btoa(String.fromCharCode(...bytes))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replace(/=+$/, "")
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
	const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"))
	return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

function importKey(secret: string, usage: KeyUsage): Promise<CryptoKey> {
	if (secret.length < MIN_SECRET_LENGTH) {
		throw new Error("NEWSLETTER_SIGNING_SECRET is missing or too short")
	}
	return crypto.subtle.importKey("raw", encoder.encode(secret), HMAC, false, [
		usage,
	])
}

export async function signLink(
	claims: LinkClaims,
	secret: string,
): Promise<string> {
	const payload = toBase64Url(encoder.encode(JSON.stringify(claims)))
	const key = await importKey(secret, "sign")
	const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload))
	return `${payload}.${toBase64Url(new Uint8Array(signature))}`
}

export async function readLink(
	token: string,
	secret: string,
	now: Date,
): Promise<LinkResult> {
	const key = await importKey(secret, "verify")
	const [payload = "", signature = "", ...rest] = token.split(".")
	try {
		const isGenuine = rest.length === 0 && await crypto.subtle.verify(
			"HMAC",
			key,
			fromBase64Url(signature),
			encoder.encode(payload),
		)
		if (!isGenuine) return { claims: null, error: LINK_ERROR.invalid }
		const claims: LinkClaims = JSON.parse(
			new TextDecoder().decode(fromBase64Url(payload)),
		)
		return claims.expiresAt !== undefined && claims.expiresAt <= now.getTime()
			? { claims: null, error: LINK_ERROR.expired }
			: { claims, error: null }
	} catch {
		// Not base64 or not JSON: a cut-off or made-up link.
		return { claims: null, error: LINK_ERROR.invalid }
	}
}
