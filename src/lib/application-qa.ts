import { env } from "@/lib/env"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import { APPLICATION_QA_STATUS } from "@/types/application-qa"
import type {
	AnswerApplicationQuestionInput,
	AnswerApplicationQuestionResult,
	ApplicationQaThread,
	GeneratedQaRow,
} from "@/types/application-qa"
import { supabase } from "@/lib/supabase"

async function readInvokeError(error: {
	message: string
	context?: { json?: () => Promise<unknown> }
}): Promise<string> {
	try {
		const payload = (await error.context?.json?.()) as
			| { error?: string }
			| undefined
		if (payload?.error) return payload.error
	} catch (parseError) {
		console.error(
			"Something went wrong reading Q&A error:",
			parseError,
		)
	}
	return error.message || APPLICATION_QA_COPY.answerFailed
}

export function toApplicationQaThread(
	row: GeneratedQaRow,
): ApplicationQaThread {
	return {
		id: row.id,
		question: row.question,
		answer: row.answer ?? "",
		missingFacts: [],
		askUser: null,
		status: APPLICATION_QA_STATUS.accepted,
		createdAt: row.created_at,
	}
}

export async function fetchApplicationQa(
	applicationId: string,
	userId: string,
): Promise<ApplicationQaThread[]> {
	const { data, error } = await supabase
		.from("generated_qa")
		.select("id, application_id, user_id, question, answer, created_at, updated_at")
		.eq("application_id", applicationId)
		.eq("user_id", userId)
		.order("created_at", { ascending: true })

	if (error) {
		console.error("Something went wrong loading application Q&A:", error)
		throw new Error(error.message)
	}

	return ((data as GeneratedQaRow[] | null) ?? []).map(toApplicationQaThread)
}

export async function invokeAnswerApplicationQuestion(
	input: AnswerApplicationQuestionInput,
): Promise<AnswerApplicationQuestionResult> {
	const question = input.question.trim()
	if (!question) {
		throw new Error(APPLICATION_QA_COPY.needQuestion)
	}

	const { data, error } = await supabase.functions.invoke(
		env.edgeAnswerApplicationQuestion,
		{
			headers: { "X-Secret-Key": env.xsecretkey },
			body: {
				applicationId: input.applicationId,
				question,
				previousAnswer: input.previousAnswer,
				feedback: input.feedback,
				qaId: input.qaId,
				history: input.history,
			},
		},
	)

	if (error) {
		const message = await readInvokeError(error)
		console.error("Something went wrong answering application question:", message)
		throw new Error(message)
	}

	const payload = data as Partial<AnswerApplicationQuestionResult> & {
		error?: string
	}
	if (payload?.error) {
		throw new Error(payload.error)
	}
	if (!payload?.id || !payload.answer || !payload.question) {
		throw new Error(APPLICATION_QA_COPY.answerFailed)
	}

	return {
		id: payload.id,
		question: payload.question,
		answer: payload.answer,
		grounded: payload.grounded !== false,
		missingFacts: Array.isArray(payload.missingFacts)
			? payload.missingFacts
			: [],
		askUser: payload.askUser ?? null,
	}
}
