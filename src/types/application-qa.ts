export const APPLICATION_QA_STATUS = {
	pending: "pending",
	accepted: "accepted",
} as const

export type ApplicationQaStatus =
	(typeof APPLICATION_QA_STATUS)[keyof typeof APPLICATION_QA_STATUS]

export interface GeneratedQaRow {
	id: string
	application_id: string
	user_id: string
	question: string
	answer: string | null
	created_at: string
	updated_at: string
}

export interface ApplicationQaThread {
	id: string
	question: string
	answer: string
	missingFacts: string[]
	askUser: string | null
	status: ApplicationQaStatus
	createdAt: string
}

export interface AnswerApplicationQuestionInput {
	applicationId: string
	question: string
	previousAnswer?: string
	feedback?: string
	qaId?: string
	history?: Array<{ role: "user" | "assistant"; content: string }>
}

export interface AnswerApplicationQuestionResult {
	id: string
	question: string
	answer: string
	grounded: boolean
	missingFacts: string[]
	askUser: string | null
}
