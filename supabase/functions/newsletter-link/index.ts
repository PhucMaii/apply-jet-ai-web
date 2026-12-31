import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createServiceClient } from "../_shared/newsletter/client.ts"
import { readNewsletterConfig } from "../_shared/newsletter/config.ts"
import { handleLink } from "../_shared/newsletter/link.ts"

Deno.serve((req) =>
	handleLink(req, {
		supabase: createServiceClient(),
		config: readNewsletterConfig((name) => Deno.env.get(name)),
	})
)
