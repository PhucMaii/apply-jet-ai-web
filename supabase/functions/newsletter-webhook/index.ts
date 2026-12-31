import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { z } from "https://esm.sh/zod@3.23.8"
import { callRpc, createServiceClient } from "../_shared/newsletter/client.ts"
import { readNewsletterConfig } from "../_shared/newsletter/config.ts"
import {
	getSuppression,
	isMailgunSignature,
} from "../_shared/newsletter/mailgun.ts"
import { jsonResponse } from "../_shared/stripe-cors.ts"

const EventSchema = z.object({
	signature: z.object({
		timestamp: z.string(),
		token: z.string(),
		signature: z.string(),
	}),
	"event-data": z.object({
		event: z.string(),
		severity: z.string().optional(),
		recipient: z.string().optional(),
		message: z.object({
			headers: z.object({ "message-id": z.string().optional() }).optional(),
		}).optional(),
	}),
})

/** Mailgun calls this when an email bounces or is reported as spam. */
Deno.serve(async (req) => {
	if (req.method !== "POST") return jsonResponse({ error: "Not allowed" }, 405)
	try {
		const parsed = EventSchema.safeParse(await req.json().catch(() => null))
		if (!parsed.success) return jsonResponse({ error: "Invalid event" }, 400)
		const { signature, "event-data": event } = parsed.data
		const config = readNewsletterConfig((name) => Deno.env.get(name))
		if (!await isMailgunSignature(signature, config.mailgunWebhookKey)) {
			return jsonResponse({ error: "Not allowed" }, 401)
		}

		const status = getSuppression(event.event, event.severity)
		if (!status || !event.recipient) return jsonResponse({ ignored: true })
		const supabase = createServiceClient()
		await callRpc(supabase, "newsletter_suppress", {
			p_email: event.recipient,
			p_status: status,
		})
		const messageId = event.message?.headers?.["message-id"]
		if (messageId) {
			const { error } = await supabase
				.from("newsletter_deliveries")
				.update({ error: status })
				.eq("mailgun_id", `<${messageId}>`)
			if (error) throw error
		}
		return jsonResponse({ saved: status })
	} catch (error) {
		// Mailgun tries again later when it gets an error.
		console.error("Something went wrong saving a Mailgun event:", error)
		return jsonResponse({ error: "Could not save the event" }, 500)
	}
})
