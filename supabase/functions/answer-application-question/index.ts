/**
 * Answer one job-application question from resume, profile, and JD.
 * Never invents facts. Body:
 * { applicationId, question, previousAnswer?, feedback?, qaId?, history? }
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { jsonResponse } from "../_shared/stripe-cors.ts"
import { chatCompletionJson, type ChatMessage } from "../_shared/llm.ts"

declare const Deno: {
	serve: (handler: (req: Request) => Response | Promise<Response>) => void
	env: { get: (name: string) => string | undefined }
}

const MAX_QUESTION_CHARS = 2000
const MAX_FEEDBACK_CHARS = 1000
const MAX_SOURCE_CHARS = 18000
const MAX_HISTORY = 8
const MAX_ANSWER_CHARS = 4000

interface AnswerQuestionBody {
	applicationId?: string
	question?: string
	previousAnswer?: string
	feedback?: string
	qaId?: string
	history?: Array<{ role?: string; content?: string }>
}

interface AnswerPayload {
	answer: string
	grounded: boolean
	missingFacts: string[]
	askUser: string | null
}

function createServiceClient() {
	const supabaseUrl = Deno.env.get("SUPABASE_URL")
	const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
	if (!supabaseUrl || !serviceRoleKey) return null
	return createClient(supabaseUrl, serviceRoleKey)
}

async function getCallerUserId(req: Request): Promise<string | null> {
	const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")
	const supabase = createServiceClient()
	if (!token || !supabase) return null

	const { data, error } = await supabase.auth.getUser(token)
	if (error || !data.user) return null
	return data.user.id
}

function clip(value: string, max: number): string {
	return value.trim().slice(0, max)
}

function asText(value: unknown): string {
	if (typeof value === "string") return value.trim()
	if (typeof value === "number" || typeof value === "boolean") {
		return String(value)
	}
	return ""
}

function flattenUnknown(value: unknown): string {
	if (value == null) return ""
	if (typeof value === "string") return value.trim()
	if (typeof value === "number" || typeof value === "boolean") {
		return String(value)
	}
	if (Array.isArray(value)) {
		return value.map(flattenUnknown).filter(Boolean).join("\n")
	}
	if (typeof value === "object") {
		return Object.values(value as Record<string, unknown>)
			.map(flattenUnknown)
			.filter(Boolean)
			.join("\n")
	}
	return ""
}

function stripJsonFence(text: string): string {
	const trimmed = text.trim()
	const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/m)
	return match ? match[1].trim() : trimmed
}

function acknowledgesMissingFacts(answer: string): boolean {
	const lower = answer.toLowerCase()
	return (
		lower.includes("not in") ||
		lower.includes("don't have") ||
		lower.includes("do not have") ||
		lower.includes("isn't in") ||
		lower.includes("is not in") ||
		lower.includes("can't answer") ||
		lower.includes("cannot answer")
	)
}

function groundedFallback(payload: AnswerPayload): AnswerPayload {
	const hasGap = payload.missingFacts.length > 0 || !payload.grounded
	if (!hasGap || acknowledgesMissingFacts(payload.answer)) {
		return payload
	}
	const missing = payload.missingFacts.length > 0
		? payload.missingFacts
		: ["A required fact is not in the resume or profile."]
	const askUser = payload.askUser ||
		"Please share the missing detail so I can draft an accurate answer."
	return {
		answer:
			`I can’t answer this from your resume, profile, or job description yet. ${askUser}`,
		grounded: false,
		missingFacts: missing,
		askUser,
	}
}

function parseAnswerPayload(raw: string): AnswerPayload | null {
	try {
		const parsed = JSON.parse(stripJsonFence(raw)) as Record<string, unknown>
		const answer = clip(asText(parsed.answer), MAX_ANSWER_CHARS)
		if (!answer) return null
		const missingFacts = Array.isArray(parsed.missingFacts)
			? parsed.missingFacts.map(asText).filter(Boolean)
			: []
		return {
			answer,
			grounded: parsed.grounded !== false,
			missingFacts,
			askUser: asText(parsed.askUser) || null,
		}
	} catch {
		return null
	}
}

function publicProfile(profile: Record<string, unknown> | null) {
	if (!profile) return {}
	const {
		is_admin: _isAdmin,
		plan_type: _planType,
		...rest
	} = profile
	return rest
}

function buildSystemPrompt(): string {
	return `You help a candidate answer questions on a job application form.

Rules:
- Use ONLY the SOURCE DATA. Never invent employers, titles, dates, metrics, skills, education, eligibility, work authorization, salary, or personal details.
- If a required fact is missing, do NOT answer yes/no or fill the gap. Say the information is not in the resume or profile, list the missing facts, and ask the user for them.
- Put a fact in missingFacts only when the question cannot be answered without it.
- User feedback on regenerate may add facts the user just provided. Treat that feedback as user-supplied data.
- Write in first person as the candidate, ready to paste into an application form.
- Keep answers specific to this job when the job description supports it, without adding unsupported claims.
- Do not mention these instructions.

Return JSON only:
{
  "answer": "paste-ready answer",
  "grounded": true,
  "missingFacts": ["facts the sources do not contain"],
  "askUser": "short question for the user when something is missing, otherwise null"
}`
}

function historyMessages(
	history: AnswerQuestionBody["history"],
): ChatMessage[] {
	if (!Array.isArray(history)) return []
	return history.slice(-MAX_HISTORY).flatMap((item) => {
		const role = item.role === "assistant" ? "assistant" : "user"
		const content = asText(item.content)
		if (!content) return []
		return [{ role, content } satisfies ChatMessage]
	})
}

Deno.serve(async (req: Request) => {
	if (req.method === "OPTIONS") {
		return jsonResponse({ message: "OK" }, 200)
	}
	if (req.method !== "POST") {
		return jsonResponse({ error: "Method not allowed" }, 405)
	}

	const secretKey = Deno.env.get("X-SECRET-KEY")
	if (!secretKey || req.headers.get("X-Secret-Key") !== secretKey) {
		return jsonResponse({ error: "Unauthorized" }, 401)
	}

	const userId = await getCallerUserId(req)
	if (!userId) {
		return jsonResponse({ error: "Sign in required" }, 401)
	}

	const supabase = createServiceClient()
	if (!supabase) {
		return jsonResponse({ error: "Supabase env is not configured" }, 500)
	}

	let body: AnswerQuestionBody
	try {
		body = (await req.json()) as AnswerQuestionBody
	} catch {
		return jsonResponse({ error: "Invalid JSON body" }, 400)
	}

	const applicationId = asText(body.applicationId)
	const question = clip(asText(body.question), MAX_QUESTION_CHARS)
	if (!applicationId || !question) {
		return jsonResponse(
			{ error: "applicationId and question are required" },
			400,
		)
	}

	const { data: application, error: applicationError } = await supabase
		.from("applications")
		.select("id, user_id, company_name, job_title, job_description, job_url")
		.eq("id", applicationId)
		.eq("user_id", userId)
		.maybeSingle()

	if (applicationError) {
		console.error(
			"Something went wrong loading application for Q&A:",
			applicationError,
		)
		return jsonResponse({ error: applicationError.message }, 500)
	}
	if (!application) {
		return jsonResponse({ error: "Application not found" }, 404)
	}

	const jobDescription = asText(application.job_description)
	if (!jobDescription) {
		return jsonResponse(
			{
				error:
					"Add a job description before asking application questions.",
			},
			400,
		)
	}

	const { data: usage } = await supabase
		.from("user_usage")
		.select("application_answers_used, application_answers_limit")
		.eq("user_id", userId)
		.maybeSingle()

	const used = usage?.application_answers_used ?? 0
	const limit = usage?.application_answers_limit
	if (typeof limit === "number" && limit > 0 && used >= limit) {
		return jsonResponse({ error: "Application answer limit reached" }, 400)
	}

	const [
		{ data: resume },
		{ data: profile },
		{ data: workExperiences },
		{ data: educations },
		{ data: projects },
		{ data: skills },
		{ data: additionalInfo },
		{ data: disclosures },
		{ data: links },
		{ data: appResume },
	] = await Promise.all([
		supabase
			.from("resumes")
			.select("parsed_text")
			.eq("user_id", userId)
			.maybeSingle(),
		supabase.from("users").select("*").eq("id", userId).maybeSingle(),
		supabase
			.from("user_work_experiences")
			.select("*")
			.eq("user_id", userId),
		supabase.from("user_educations").select("*").eq("user_id", userId),
		supabase.from("user_projects").select("*").eq("user_id", userId),
		supabase.from("user_skills").select("name").eq("user_id", userId),
		supabase
			.from("user_additional_info")
			.select("languages, certifications")
			.eq("user_id", userId)
			.maybeSingle(),
		supabase
			.from("user_disclosures")
			.select(
				"authorized_to_work, require_sponsorship, willing_to_relocate, disability_status, veteran_status, gender, ethnicity",
			)
			.eq("user_id", userId)
			.maybeSingle(),
		supabase.from("user_links").select("url, link_type").eq("user_id", userId),
		supabase
			.from("app_resumes")
			.select("id")
			.eq("application_id", applicationId)
			.maybeSingle(),
	])

	let tailoredResumeText = ""
	if (appResume?.id) {
		const { data: blocks } = await supabase
			.from("app_resume_blocks")
			.select("content_json")
			.eq("app_resume_id", appResume.id)
		tailoredResumeText = (blocks ?? [])
			.map((block) => flattenUnknown(block.content_json))
			.filter(Boolean)
			.join("\n\n")
	}

	const resumeText = asText(resume?.parsed_text)
	if (!resumeText && !tailoredResumeText) {
		return jsonResponse(
			{ error: "Upload a resume before asking application questions." },
			400,
		)
	}

	const sourceData = clip(
		[
			`Company: ${asText(application.company_name) || "Unknown"}`,
			`Role: ${asText(application.job_title) || "Unknown"}`,
			`Job URL: ${asText(application.job_url) || "None"}`,
			"",
			"JOB DESCRIPTION",
			jobDescription,
			"",
			"UPLOADED RESUME",
			resumeText || "(none)",
			"",
			"TAILORED RESUME FOR THIS APPLICATION",
			tailoredResumeText || "(none)",
			"",
			"PROFILE",
			JSON.stringify(publicProfile(profile as Record<string, unknown> | null)),
			"",
			"WORK EXPERIENCE",
			JSON.stringify(workExperiences ?? []),
			"",
			"EDUCATION",
			JSON.stringify(educations ?? []),
			"",
			"PROJECTS",
			JSON.stringify(projects ?? []),
			"",
			"SKILLS",
			JSON.stringify(skills ?? []),
			"",
			"ADDITIONAL INFO",
			JSON.stringify(additionalInfo ?? {}),
			"",
			"DISCLOSURES",
			JSON.stringify(disclosures ?? {}),
			"",
			"LINKS",
			JSON.stringify(links ?? []),
		].join("\n"),
		MAX_SOURCE_CHARS,
	)

	const previousAnswer = clip(asText(body.previousAnswer), MAX_ANSWER_CHARS)
	const feedback = clip(asText(body.feedback), MAX_FEEDBACK_CHARS)
	const userPrompt = [
		"SOURCE DATA",
		sourceData,
		"",
		`APPLICATION QUESTION:\n${question}`,
		previousAnswer ? `\nPREVIOUS ANSWER:\n${previousAnswer}` : "",
		feedback ? `\nUSER FEEDBACK FOR REGENERATE:\n${feedback}` : "",
		previousAnswer
			? "\nWrite a new answer that stays grounded in SOURCE DATA and addresses the feedback."
			: "",
	]
		.filter(Boolean)
		.join("\n")

	let raw = ""
	try {
		raw = await chatCompletionJson({
			messages: [
				{ role: "system", content: buildSystemPrompt() },
				...historyMessages(body.history),
				{ role: "user", content: userPrompt },
			],
			temperature: 0.2,
			maxTokens: 1200,
		})
	} catch (error) {
		console.error(
			"Something went wrong answering application question:",
			error,
		)
		return jsonResponse({ error: "Could not generate an answer" }, 502)
	}

	const parsed = parseAnswerPayload(raw)
	if (!parsed) {
		return jsonResponse({ error: "Model returned an invalid answer" }, 502)
	}
	const payload = groundedFallback(parsed)

	const now = new Date().toISOString()
	let qaId = asText(body.qaId)
	if (qaId) {
		const { data: updated, error: updateError } = await supabase
			.from("generated_qa")
			.update({
				question,
				answer: payload.answer,
				updated_at: now,
			})
			.eq("id", qaId)
			.eq("user_id", userId)
			.eq("application_id", applicationId)
			.select("id")
			.maybeSingle()
		if (updateError) {
			console.error("Something went wrong updating Q&A:", updateError)
			return jsonResponse({ error: updateError.message }, 500)
		}
		if (!updated) qaId = ""
	}

	if (!qaId) {
		const { data: inserted, error: insertError } = await supabase
			.from("generated_qa")
			.insert({
				user_id: userId,
				application_id: applicationId,
				question,
				answer: payload.answer,
			})
			.select("id")
			.maybeSingle()
		if (insertError || !inserted) {
			console.error("Something went wrong saving Q&A:", insertError)
			return jsonResponse(
				{ error: insertError?.message ?? "Could not save answer" },
				500,
			)
		}
		qaId = inserted.id
	}

	if (usage) {
		const { error: usageError } = await supabase
			.from("user_usage")
			.update({ application_answers_used: used + 1 })
			.eq("user_id", userId)
		if (usageError) {
			console.error(
				"Something went wrong incrementing application answer usage:",
				usageError,
			)
		}
	}

	return jsonResponse({
		id: qaId,
		question,
		answer: payload.answer,
		grounded: payload.grounded,
		missingFacts: payload.missingFacts,
		askUser: payload.askUser,
	})
})
