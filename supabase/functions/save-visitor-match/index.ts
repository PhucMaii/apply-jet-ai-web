/**
 * Store a visitor's resume, job description and match report.
 *
 * Multipart body: `match` (JSON, see MatchSchema) and an optional `file`.
 * Returns: { matchId }
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { z } from "https://esm.sh/zod@3.23.8"
import { getCallerIp } from "../_shared/caller.ts"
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

const MAX_FILE_BYTES = 5 * 1024 * 1024
/** The file plus room for the text fields around it. */
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 1024 * 1024
const MAX_RESUME_CHARS = 60_000
const MAX_JOB_CHARS = 20_000
const MAX_NAME_CHARS = 200
const MAX_REPORT_ITEMS = 300
const MAX_MATCHES_PER_IP_PER_DAY = 40
const DAY_MS = 24 * 60 * 60 * 1000

interface FileFormat {
	contentType: string
	/** First bytes of every file in this format. */
	signature: string
}

const FORMAT_BY_EXTENSION: Record<string, FileFormat> = {
	pdf: { contentType: "application/pdf", signature: "%PDF-" },
	docx: {
		contentType:
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		signature: "PK\x03\x04",
	},
}

/** Postgres rejects NUL characters, which some PDFs contain. */
const storableText = (maxChars: number) =>
	z
		.string()
		.max(maxChars)
		.transform((value) => value.replaceAll("\0", "").toWellFormed().trim())

const MatchSchema = z.object({
	claimToken: z.string().uuid(),
	anonId: z.string().max(100).nullable(),
	resumeText: storableText(MAX_RESUME_CHARS).pipe(z.string().min(1)),
	jobDescription: storableText(MAX_JOB_CHARS).pipe(z.string().min(1)),
	jobTitle: storableText(MAX_NAME_CHARS).nullable(),
	report: z.object({
		score: z.number().int().min(0).max(100),
		matchedKeywords: z.array(z.string().max(100)).max(MAX_REPORT_ITEMS),
		totalKeywords: z.number().int().min(0),
		suggestions: z
			.array(
				z.object({
					id: z.string().max(150),
					title: z.string().max(200),
					detail: z.string().max(500),
					points: z.number().min(0).max(100),
				}),
			)
			.max(MAX_REPORT_ITEMS),
	}),
})

type Match = z.infer<typeof MatchSchema>

function parseMatch(value: FormDataEntryValue | null): Match | null {
	if (typeof value !== "string") return null
	try {
		const parsed = MatchSchema.safeParse(JSON.parse(value))
		return parsed.success ? parsed.data : null
	} catch {
		return null
	}
}

function getFileExtension(fileName: string): string {
	return fileName.split(".").pop()?.toLowerCase() ?? ""
}

function getFileFormat(file: File): FileFormat | undefined {
	const extension = getFileExtension(file.name)
	return Object.hasOwn(FORMAT_BY_EXTENSION, extension)
		? FORMAT_BY_EXTENSION[extension]
		: undefined
}

/** Checks the content too, because a file name can claim any format. */
async function isStorableFile(file: File): Promise<boolean> {
	const format = getFileFormat(file)
	if (!format || file.size > MAX_FILE_BYTES) return false
	const header = await file.slice(0, format.signature.length).arrayBuffer()
	return String.fromCharCode(...new Uint8Array(header)) === format.signature
}

async function hasReachedDailyLimit(
	supabase: ServiceClient,
	ipHash: string,
): Promise<boolean> {
	const { count, error } = await supabase
		.from(VISITOR_MATCHES_TABLE)
		.select("id", { count: "exact", head: true })
		.eq("ip_hash", ipHash)
		.gt("created_at", new Date(Date.now() - DAY_MS).toISOString())
	if (error) throw error
	return (count ?? 0) >= MAX_MATCHES_PER_IP_PER_DAY
}

async function findVisitorId(
	supabase: ServiceClient,
	anonId: string | null,
): Promise<number | null> {
	if (!anonId) return null
	const { data, error } = await supabase
		.from("visitors")
		.select("id")
		.eq("anon_id", anonId)
		.limit(1)
		.maybeSingle()
	if (error) throw error
	return data?.id ?? null
}

/** Sends bytes, because storage would trust the type the browser put on a File. */
async function uploadResumeFile(
	supabase: ServiceClient,
	file: File,
): Promise<string> {
	const path = `${crypto.randomUUID()}.${getFileExtension(file.name)}`
	const { error } = await supabase.storage
		.from(VISITOR_RESUMES_BUCKET)
		.upload(path, await file.arrayBuffer(), {
			contentType: getFileFormat(file)?.contentType,
		})
	if (error) throw error
	return path
}

Deno.serve(async (req) => {
	if (req.method === "OPTIONS") {
		return new Response("ok", { headers: STRIPE_FUNCTION_CORS })
	}

	if (req.method !== "POST") {
		return jsonResponse({ error: "Method not allowed" }, 405)
	}
	if (Number(req.headers.get("content-length")) > MAX_REQUEST_BYTES) {
		return jsonResponse({ error: "Expected a file up to 5 MB" }, 413)
	}

	try {
		const form = await req.formData().catch(() => null)
		if (!form) return jsonResponse({ error: "Expected form data" }, 400)

		const match = parseMatch(form.get("match"))
		if (!match) return jsonResponse({ error: "Invalid match data" }, 400)

		const fileEntry = form.get("file")
		const file = fileEntry instanceof File ? fileEntry : null
		if (file && !(await isStorableFile(file))) {
			return jsonResponse({ error: "Expected a PDF or DOCX up to 5 MB" }, 400)
		}

		const supabase = createServiceClient()
		const ipHash = await hashValue(getCallerIp(req))
		if (await hasReachedDailyLimit(supabase, ipHash)) {
			return jsonResponse({ error: "Daily limit reached" }, 429)
		}

		const visitorId = await findVisitorId(supabase, match.anonId)
		const filePath = file ? await uploadResumeFile(supabase, file) : null

		const { data, error } = await supabase
			.from(VISITOR_MATCHES_TABLE)
			.insert({
				claim_token_hash: await hashValue(match.claimToken),
				ip_hash: ipHash,
				visitor_id: visitorId,
				resume_text: match.resumeText,
				resume_file_name: file?.name.slice(0, MAX_NAME_CHARS).toWellFormed() ?? null,
				resume_file_path: filePath,
				job_title: match.jobTitle,
				job_description: match.jobDescription,
				score: match.report.score,
				report: match.report,
			})
			.select("id")
			.single()
		if (error) throw error

		return jsonResponse({ matchId: data.id })
	} catch (error) {
		console.error("Something went wrong saving visitor match:", error)
		return jsonResponse({ error: "Could not save this match" }, 500)
	}
})
