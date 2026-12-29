import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
	LATEST_MATCH_QUERY_KEY,
	useLatestMatchQuery,
} from "@/hooks/use-latest-match-query"
import { trackResumeScored } from "@/lib/analytics"
import {
	MAX_JOB_CHARS,
	MAX_RESUME_CHARS,
	MIN_JOB_CHARS,
	MIN_RESUME_CHARS,
} from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import {
	saveVisitorMatch,
	type SaveMatchInput,
} from "@/lib/resume-score/match-api"
import { readResumeFile } from "@/lib/resume-score/resume-file"
import {
	isSameReport,
	scoreResumeMatch,
} from "@/lib/resume-score/score-resume-match"
import {
	clearTabReport,
	loadTabReport,
	saveTabReport,
} from "@/lib/resume-score/visitor-storage"
import type {
	MatchReport,
	MatchSaveStatus,
	ResumeScoreField,
	ResumeScoreInput,
} from "@/types/resume-score"
import { getVisitorAnonId } from "../../hooks/useVisitorAnonId"

export type ResumeScoreErrors = Partial<Record<ResumeScoreField, string>>

const { errors: ERROR_COPY } = RESUME_SCORE_COPY

function validateResume({
	resumeFile,
	resumeText,
}: Pick<ResumeScoreInput, "resumeFile" | "resumeText">): string | undefined {
	if (resumeText.length >= MIN_RESUME_CHARS) return undefined
	if (resumeFile) return ERROR_COPY.fileUnreadable
	return resumeText ? ERROR_COPY.resumeTooShort : ERROR_COPY.resumeRequired
}

function validateJob(jobDescription: string): string | undefined {
	if (!jobDescription) return ERROR_COPY.jobRequired
	if (jobDescription.length < MIN_JOB_CHARS) return ERROR_COPY.jobTooShort
	return undefined
}

async function resolveInput(input: ResumeScoreInput): Promise<ResumeScoreInput> {
	const resumeText = input.resumeFile
		? await readResumeFile(input.resumeFile)
		: input.resumeText.trim()
	return {
		...input,
		resumeText: resumeText.slice(0, MAX_RESUME_CHARS),
		jobDescription: input.jobDescription.trim().slice(0, MAX_JOB_CHARS),
	}
}

export function useResumeScore() {
	const queryClient = useQueryClient()
	const { data: latestMatch } = useLatestMatchQuery()

	const [tabReport, setTabReport] = useState<MatchReport | null>(loadTabReport)
	const [isStartingOver, setIsStartingOver] = useState(false)
	const [isScoring, setIsScoring] = useState(false)
	const [errors, setErrors] = useState<ResumeScoreErrors>({})
	const [saveStatus, setSaveStatus] = useState<MatchSaveStatus>("idle")
	const [lastMatch, setLastMatch] = useState<SaveMatchInput | null>(null)

	async function saveMatch(match: SaveMatchInput) {
		setLastMatch(match)
		setSaveStatus("saving")
		try {
			await saveVisitorMatch(match)
			await queryClient.invalidateQueries({
				queryKey: [LATEST_MATCH_QUERY_KEY],
			})
			setSaveStatus("saved")
		} catch (error) {
			console.error("Something went wrong saving the match score:", error)
			setSaveStatus("failed")
		}
	}

	async function runScore(rawInput: ResumeScoreInput) {
		const input = await resolveInput(rawInput)
		const inputErrors: ResumeScoreErrors = {
			resume: validateResume(input),
			jobDescription: validateJob(input.jobDescription),
		}
		if (inputErrors.resume || inputErrors.jobDescription) {
			setErrors(inputErrors)
			return
		}

		const report = scoreResumeMatch(input)
		if (!report) {
			setErrors({ jobDescription: ERROR_COPY.jobFewSkills })
			return
		}

		saveTabReport(report)
		setTabReport(report)
		setIsStartingOver(false)
		trackResumeScored({
			score: report.score,
			suggestionCount: report.suggestions.length,
		})
		void saveMatch({ ...input, anonId: getVisitorAnonId(), report })
	}

	async function score(input: ResumeScoreInput) {
		setErrors({})
		setIsScoring(true)
		try {
			await runScore(input)
		} catch (error) {
			console.error("Something went wrong scoring the resume:", error)
			setErrors({ jobDescription: ERROR_COPY.unexpected })
		} finally {
			setIsScoring(false)
		}
	}

	function startOver() {
		clearTabReport()
		setTabReport(null)
		setSaveStatus("idle")
		setIsStartingOver(true)
	}

	const savedReport = isStartingOver ? null : (latestMatch?.report ?? null)
	const report = tabReport ?? savedReport
	// A failed save or claim leaves an older job as the latest match.
	const isLatestMatchShown =
		report && latestMatch && isSameReport(report, latestMatch.report)

	return {
		report,
		applicationId: isLatestMatchShown ? latestMatch.applicationId : null,
		errors,
		isScoring,
		saveStatus,
		score,
		startOver,
		retrySave: () => {
			if (lastMatch) void saveMatch(lastMatch)
		},
	}
}
