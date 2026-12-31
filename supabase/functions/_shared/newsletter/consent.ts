import type { User } from "https://esm.sh/@supabase/supabase-js@2"
import { z } from "https://esm.sh/zod@3.23.8"
import { jsonResponse, STRIPE_FUNCTION_CORS } from "../stripe-cors.ts"
import { callRpc } from "./client.ts"
import { sendConfirmation } from "./confirmation.ts"
import { type LinkContext, unsubscribe } from "./link.ts"

const RequestSchema = z.discriminatedUnion("action", [
	z.object({
		action: z.literal("subscribe"),
		source: z.enum(["signup", "account", "banner"]),
	}),
	z.object({ action: z.literal("unsubscribe") }),
	z.object({ action: z.literal("close-banner") }),
])

/**
 * Google has checked these addresses. Supabase does not check addresses typed
 * into our own form, so those people get a confirmation link first.
 */
function hasVerifiedEmail({ email, identities }: User): boolean {
	return (identities ?? []).some(({ provider, identity_data: data }) =>
		provider === "google" &&
		data?.email_verified === true &&
		data.email?.toLowerCase() === email?.toLowerCase()
	)
}

/** A signed-in person changing their own subscription. */
export async function handleConsent(
	req: Request,
	{ supabase, config }: LinkContext,
): Promise<Response> {
	if (req.method === "OPTIONS") {
		return new Response(null, { headers: STRIPE_FUNCTION_CORS })
	}
	if (req.method !== "POST") return jsonResponse({ error: "Not allowed" }, 405)

	try {
		const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
		const { data: { user } } = await supabase.auth.getUser(token ?? "")
		if (!user?.email) return jsonResponse({ error: "Sign in first" }, 401)
		const parsed = RequestSchema.safeParse(await req.json().catch(() => null))
		if (!parsed.success) return jsonResponse({ error: "Invalid request" }, 400)

		if (parsed.data.action === "unsubscribe") {
			await unsubscribe(supabase, user.id)
			return jsonResponse({ status: "unsubscribed" })
		}
		if (parsed.data.action === "close-banner") {
			const { error } = await supabase.from("newsletter_subscribers").upsert(
				{ user_id: user.id, banner_closed_at: new Date().toISOString() },
				{ onConflict: "user_id" },
			)
			if (error) throw error
			return jsonResponse({ status: "closed" })
		}

		const status = await callRpc<string>(supabase, "newsletter_subscribe", {
			p_user_id: user.id,
			p_source: parsed.data.source,
			p_is_verified: hasVerifiedEmail(user),
		})
		const isEmailSent = status === "pending" &&
			await sendConfirmation(supabase, config, {
				userId: user.id,
				email: user.email,
			})
		return jsonResponse({ status, isEmailSent })
	} catch (error) {
		console.error("Something went wrong saving newsletter consent:", error)
		return jsonResponse({ error: "Could not save your choice" }, 500)
	}
}
