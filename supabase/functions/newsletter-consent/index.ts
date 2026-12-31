import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createServiceClient } from "../_shared/newsletter/client.ts"
import { readNewsletterConfig } from "../_shared/newsletter/config.ts"
import { handleConsent } from "../_shared/newsletter/consent.ts"

Deno.serve((req) =>
	handleConsent(req, {
		supabase: createServiceClient(),
		config: readNewsletterConfig((name) => Deno.env.get(name)),
	})
)
