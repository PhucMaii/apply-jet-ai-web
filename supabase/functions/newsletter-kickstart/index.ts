import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createServiceClient } from "../_shared/newsletter/client.ts"
import { readNewsletterConfig } from "../_shared/newsletter/config.ts"
import { handleKickstart } from "../_shared/newsletter/kickstart.ts"

Deno.serve((req) =>
	handleKickstart(req, {
		supabase: createServiceClient(),
		config: readNewsletterConfig((name) => Deno.env.get(name)),
	})
)
