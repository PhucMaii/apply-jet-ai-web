export interface MatchSuggestion {
	id: string
	title: string
	detail: string
	/** Estimated points this fix adds to the match score. */
	points: number
}

export interface MatchReport {
	/** 0–100 */
	score: number
	matchedKeywords: string[]
	totalKeywords: number
	/** Ordered by impact, highest first. */
	suggestions: MatchSuggestion[]
}

export interface SavedMatch {
	id: string
	applicationId: string | null
	jobTitle: string | null
	report: MatchReport
}

export interface ResumeScoreInput {
	resumeFile: File | null
	resumeText: string
	jobDescription: string
}

export type ResumeScoreField = "resume" | "jobDescription"

export type MatchSaveStatus = "idle" | "saving" | "saved" | "failed"
