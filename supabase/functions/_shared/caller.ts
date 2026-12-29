import type { createClient } from "https://esm.sh/@supabase/supabase-js@2"

type ServiceClient = ReturnType<typeof createClient>

/** Returns the signed-in user's id, or null for anonymous and invalid tokens. */
export async function getCallerUserId(
	supabase: Pick<ServiceClient, "auth">,
	req: Request,
): Promise<string | null> {
	const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
	if (!token) return null
	const { data, error } = await supabase.auth.getUser(token)
	return error ? null : data.user.id
}

/**
 * Cloudflare sets `cf-connecting-ip` itself. Callers can prepend anything to
 * `x-forwarded-for`, so it is only a fallback for local development.
 */
export function getCallerIp(req: Request): string {
	const forwardedIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
	return req.headers.get("cf-connecting-ip") ?? forwardedIp ?? "unknown"
}
