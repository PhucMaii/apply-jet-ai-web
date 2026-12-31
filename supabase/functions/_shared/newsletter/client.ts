import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

export type ServiceClient = ReturnType<typeof createServiceClient>

/** Has full access to the database. Never return it or its key to a caller. */
export function createServiceClient(
	url = Deno.env.get("SUPABASE_URL") ?? "",
	key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
) {
	return createClient(url, key, { auth: { persistSession: false } })
}

/** Calls a database function and throws when it fails. */
export async function callRpc<Result>(
	supabase: ServiceClient,
	name: string,
	params: Record<string, unknown>,
): Promise<Result> {
	const { data, error } = await supabase.rpc(name, params)
	if (error) throw new Error(`${name} failed: ${error.message}`)
	return data as Result
}
