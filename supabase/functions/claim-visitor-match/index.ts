/**
 * Move everything a visitor uploaded to the signed-in caller.
 *
 * Body: { claimToken }
 * Returns: { claimedCount }
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { z } from "https://esm.sh/zod@3.23.8"
import { getCallerUserId } from "../_shared/caller.ts"
import { jsonResponse, STRIPE_FUNCTION_CORS } from "../_shared/stripe-cors.ts"
import {
	createServiceClient,
	hashValue,
	VISITOR_MATCHES_TABLE,
	VISITOR_RESUMES_BUCKET,
} from "../_shared/visitor-match.ts"

declare const Deno: {
	serve: (handler: (req: Request) => Response | Promise<Response>) => void
}

type ServiceClient = ReturnType<typeof createServiceClient>

const USER_RESUMES_BUCKET = "resumes"

/** Another request for the same claim already copied the file. */
const ALREADY_COPIED = /already exists/i

const ClaimSchema = z.object({ claimToken: z.string().uuid() })

async function hasUserRow(
	supabase: ServiceClient,
	userId: string,
): Promise<boolean> {
	const { data, error } = await supabase
		.from("users")
		.select("id")
		.eq("id", userId)
		.maybeSingle()
	if (error) throw error
	return Boolean(data)
}

async function hasResume(
	supabase: ServiceClient,
	userId: string,
): Promise<boolean> {
	const { count, error } = await supabase
		.from("resumes")
		.select("id", { count: "exact", head: true })
		.eq("user_id", userId)
	if (error) throw error
	return (count ?? 0) > 0
}

async function findLatestFilePath(
	supabase: ServiceClient,
	claimTokenHash: string,
): Promise<string | null> {
	const { data, error } = await supabase
		.from(VISITOR_MATCHES_TABLE)
		.select("resume_file_path")
		.eq("claim_token_hash", claimTokenHash)
		.is("user_id", null)
		.order("created_at", { ascending: false })
		.limit(1)
		.maybeSingle()
	if (error) throw error
	return data?.resume_file_path ?? null
}

/** A failed copy must not block the claim: the parsed text still transfers. */
async function copyResumeFile(
	supabase: ServiceClient,
	{ filePath, userId }: { filePath: string; userId: string },
): Promise<string | null> {
	const destination = `${userId}/${filePath}`
	const { error } = await supabase.storage
		.from(VISITOR_RESUMES_BUCKET)
		.copy(filePath, destination, { destinationBucket: USER_RESUMES_BUCKET })
	if (error && !ALREADY_COPIED.test(error.message)) {
		console.error("Something went wrong copying visitor resume:", error)
		return null
	}
	return supabase.storage.from(USER_RESUMES_BUCKET).getPublicUrl(destination)
		.data.publicUrl
}

async function resolveResumeFileUrl(
	supabase: ServiceClient,
	{ claimTokenHash, userId }: { claimTokenHash: string; userId: string },
): Promise<string | null> {
	const filePath = await findLatestFilePath(supabase, claimTokenHash)
	if (!filePath || (await hasResume(supabase, userId))) return null
	return copyResumeFile(supabase, { filePath, userId })
}

Deno.serve(async (req) => {
	if (req.method === "OPTIONS") {
		return new Response("ok", { headers: STRIPE_FUNCTION_CORS })
	}

	try {
		const supabase = createServiceClient()
		const userId = await getCallerUserId(supabase, req)
		if (!userId) return jsonResponse({ error: "Unauthorized" }, 401)

		const body = ClaimSchema.safeParse(await req.json().catch(() => null))
		if (!body.success) {
			return jsonResponse({ error: "Invalid claim token" }, 400)
		}

		if (!(await hasUserRow(supabase, userId))) {
			return jsonResponse({ error: "Account is still being set up" }, 409)
		}

		const claimTokenHash = await hashValue(body.data.claimToken)
		const { data, error } = await supabase.rpc("claim_visitor_matches", {
			p_claim_token_hash: claimTokenHash,
			p_user_id: userId,
			p_resume_file_url: await resolveResumeFileUrl(supabase, {
				claimTokenHash,
				userId,
			}),
		})
		if (error) throw error

		return jsonResponse({ claimedCount: data })
	} catch (error) {
		console.error("Something went wrong claiming visitor matches:", error)
		return jsonResponse({ error: "Could not transfer your score" }, 500)
	}
})
