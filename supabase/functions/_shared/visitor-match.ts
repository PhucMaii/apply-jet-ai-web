import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

declare const Deno: {
	env: { get: (name: string) => string | undefined }
}

export const VISITOR_RESUMES_BUCKET = "visitor-resumes"
export const VISITOR_MATCHES_TABLE = "visitor_matches"

export function createServiceClient() {
	const supabaseUrl = Deno.env.get("SUPABASE_URL")
	const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
	if (!supabaseUrl || !serviceRoleKey) {
		throw new Error("Expected Supabase URL and service role key to be set")
	}
	return createClient(supabaseUrl, serviceRoleKey)
}

export async function hashValue(value: string): Promise<string> {
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(value),
	)
	return Array.from(new Uint8Array(digest))
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("")
}
