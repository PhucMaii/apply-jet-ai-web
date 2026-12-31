import { z } from "https://esm.sh/zod@3.23.8"
import { jsonResponse, STRIPE_FUNCTION_CORS } from "../stripe-cors.ts"
import { callRpc, type ServiceClient } from "./client.ts"
import type { NewsletterConfig } from "./config.ts"
import { LINK_ACTION, type LinkClaims, readLink } from "./tokens.ts"

const MAX_TOKEN_CHARS = 1_000

const RequestSchema = z.object({
	token: z.string().min(1).max(MAX_TOKEN_CHARS),
	action: z.nativeEnum(LINK_ACTION),
	answer: z.enum(["yes", "no"]).optional(),
})
type LinkRequest = z.infer<typeof RequestSchema>

export interface LinkContext {
	supabase: ServiceClient
	config: NewsletterConfig
}

/**
 * Buttons on our newsletter pages, and one-click unsubscribe from mail apps.
 * Opening a link never changes anything, because email scanners open links.
 */
export async function handleLink(
	req: Request,
	{ supabase, config }: LinkContext,
): Promise<Response> {
	if (req.method === "OPTIONS") {
		return new Response(null, { headers: STRIPE_FUNCTION_CORS })
	}
	const urlToken = new URL(req.url).searchParams.get("token")
	if (req.method === "GET" && urlToken) {
		const page = new URL("/newsletter/unsubscribe", config.siteOrigin)
		page.searchParams.set("token", urlToken)
		return Response.redirect(page.toString(), 302)
	}
	if (req.method !== "POST") return jsonResponse({ error: "Not allowed" }, 405)

	try {
		const request = await readRequest(req, urlToken)
		if (!request) return jsonResponse({ error: "invalid" }, 400)
		const { claims, error } = await readLink(
			request.token,
			config.signingSecret,
			new Date(),
		)
		if (error) return jsonResponse({ error }, 400)
		if (claims.action !== request.action) {
			return jsonResponse({ error: "invalid" }, 400)
		}
		return jsonResponse({ result: await applyLink(supabase, claims, request) })
	} catch (error) {
		console.error("Something went wrong handling a newsletter link:", error)
		return jsonResponse({ error: "failed" }, 500)
	}
}

async function readRequest(
	req: Request,
	urlToken: string | null,
): Promise<LinkRequest | null> {
	// Mail apps post a fixed form body, with the token in the address.
	const body = urlToken
		? { token: urlToken, action: LINK_ACTION.unsubscribe }
		: await req.json().catch(() => null)
	const parsed = RequestSchema.safeParse(body)
	return parsed.success ? parsed.data : null
}

async function applyLink(
	supabase: ServiceClient,
	{ action, id, email }: LinkClaims,
	{ answer }: LinkRequest,
): Promise<string> {
	switch (action) {
		case LINK_ACTION.unsubscribe:
			await unsubscribe(supabase, id)
			return "unsubscribed"
		case LINK_ACTION.confirm: {
			const isConfirmed = await callRpc<boolean>(
				supabase,
				"newsletter_confirm",
				{ p_user_id: id, p_email: email ?? "" },
			)
			return isConfirmed ? "confirmed" : "not-pending"
		}
		case LINK_ACTION.stop:
			return await callRpc<string>(supabase, "newsletter_stop_issue", {
				p_issue_id: id,
			})
		case LINK_ACTION.feedback: {
			const { error } = await supabase.from("newsletter_feedback").upsert(
				{ delivery_id: id, answer: answer ?? "yes" },
				{ onConflict: "delivery_id" },
			)
			if (error) throw error
			return "saved"
		}
	}
}

export async function unsubscribe(
	supabase: ServiceClient,
	userId: string,
): Promise<void> {
	// A test email to an address without an account has nobody to unsubscribe.
	if (!userId) return
	const { error } = await supabase
		.from("newsletter_subscribers")
		.update({
			status: "unsubscribed",
			unsubscribed_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		})
		.eq("user_id", userId)
		.in("status", ["pending", "subscribed"])
	if (error) throw error
}
