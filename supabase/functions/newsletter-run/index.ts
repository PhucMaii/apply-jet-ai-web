import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createServiceClient } from "../_shared/newsletter/client.ts"
import { readNewsletterConfig } from "../_shared/newsletter/config.ts"
import { runNewsletter } from "../_shared/newsletter/run.ts"
import { isSameSecret } from "../_shared/newsletter/secret.ts"
import { jsonResponse } from "../_shared/stripe-cors.ts"

/** Provided by Supabase: keeps the function alive after it has answered. */
declare const EdgeRuntime: { waitUntil(work: Promise<unknown>): void }

const SECRET_HEADER = "x-newsletter-secret"

/** Called by the database schedule only. See the newsletter migration. */
Deno.serve(async (req) => {
	const config = readNewsletterConfig((name) => Deno.env.get(name))
	const secret = req.headers.get(SECRET_HEADER) ?? ""
	if (req.method !== "POST" || !await isSameSecret(secret, config.cronSecret)) {
		return jsonResponse({ error: "Not allowed" }, 401)
	}

	// The schedule does not wait for an answer, so the work continues after it.
	EdgeRuntime.waitUntil(
		runNewsletter({ supabase: createServiceClient(), config, now: new Date() })
			.then((result) => console.log("Newsletter:", result))
			.catch((error) =>
				console.error("Something went wrong running the newsletter:", error)
			),
	)
	return jsonResponse({ started: true }, 202)
})
