import { z } from "https://esm.sh/zod@3.23.8"
import { jsonResponse, STRIPE_FUNCTION_CORS } from "../stripe-cors.ts"
import type { ServiceClient } from "./client.ts"
import type { NewsletterConfig } from "./config.ts"
import { kickstartPreview } from "./run.ts"

const RequestSchema = z.object({}).passthrough()

async function isAdminCaller(
	supabase: ServiceClient,
	req: Request,
): Promise<boolean> {
	const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
	if (!token) return false
	const { data: { user } } = await supabase.auth.getUser(token)
	if (!user) return false
	const { data, error } = await supabase
		.from("users")
		.select("is_admin")
		.eq("id", user.id)
		.maybeSingle()
	if (error) {
		console.error(
			"Something went wrong checking admin for newsletter kickstart:",
			error,
		)
		return false
	}
	return data?.is_admin === true
}

/** An admin asking for the next preview, without sending the issue. */
export async function handleKickstart(
	req: Request,
	{ supabase, config }: { supabase: ServiceClient; config: NewsletterConfig },
): Promise<Response> {
	if (req.method === "OPTIONS") {
		return new Response(null, { headers: STRIPE_FUNCTION_CORS })
	}
	if (req.method !== "POST") return jsonResponse({ error: "Not allowed" }, 405)

	try {
		if (!await isAdminCaller(supabase, req)) {
			return jsonResponse({ error: "Not allowed" }, 403)
		}
		const parsed = RequestSchema.safeParse(await req.json().catch(() => ({})))
		if (!parsed.success) return jsonResponse({ error: "Invalid request" }, 400)

		const result = await kickstartPreview({
			supabase,
			config,
			now: new Date(),
		})
		return jsonResponse({ ...result })
	} catch (error) {
		console.error("Something went wrong starting a newsletter preview:", error)
		return jsonResponse({ error: "Could not start the preview" }, 500)
	}
}
