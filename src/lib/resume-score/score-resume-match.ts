import {
	extractJDKeywords,
	matchKeywords,
	scoreParseability,
	structuralScore,
	type ExtractedKeyword,
	type ParseabilityCheck,
} from "@/lib/ats-keywords"
import { MIN_JOB_KEYWORDS } from "@/lib/resume-score/config"
import type { MatchReport, MatchSuggestion } from "@/types/resume-score"

const KEYWORD_SHARE = 0.8
const FORMAT_SHARE = 0.2
const MAX_SCORE = 100

const FORMAT_FIXES: Record<string, Pick<MatchSuggestion, "title" | "detail">> = {
	"Standard section headers present": {
		title: "Use standard section headings",
		detail:
			"Label sections Experience, Education and Skills so screening software can sort them.",
	},
	"Consistent date formatting": {
		title: "Add clear dates to each role",
		detail: "Use one format throughout, such as Jan 2023 – Present.",
	},
	"Contact information present": {
		title: "Add your contact details",
		detail: "Include an email address and phone number near the top.",
	},
}

interface MapKeywordInput {
	keyword: ExtractedKeyword
	totalWeight: number
}

function getKeywordTitle({ category, term }: ExtractedKeyword): string {
	return category === "soft_skill"
		? `Give an example of ${term.toLowerCase()}`
		: `Show your ${term} experience`
}

function describeMissingKeyword({ isRequired }: ExtractedKeyword): string {
	const importance = isRequired ? "a requirement" : "a nice-to-have"
	return `This job lists it as ${importance}. If you have used it, say where and what came of it.`
}

function mapKeywordToSuggestion({
	keyword,
	totalWeight,
}: MapKeywordInput): MatchSuggestion {
	return {
		id: `keyword-${keyword.term.toLowerCase()}`,
		title: getKeywordTitle(keyword),
		detail: describeMissingKeyword(keyword),
		points: (keyword.weight / totalWeight) * MAX_SCORE * KEYWORD_SHARE,
	}
}

function mapFailedCheckToSuggestion({
	check,
	penalty,
}: ParseabilityCheck): MatchSuggestion {
	const fix = FORMAT_FIXES[check] ?? { title: check, detail: "" }
	return { id: `format-${check}`, ...fix, points: penalty * FORMAT_SHARE }
}

function toScore(value: number): number {
	return Math.round(Math.min(MAX_SCORE, Math.max(0, value)))
}

export function sumPoints(suggestions: MatchSuggestion[]): number {
	return suggestions.reduce((total, { points }) => total + points, 0)
}

function getReportKey(report: MatchReport): string {
	const { score, totalKeywords, matchedKeywords, suggestions } = report
	const fixIds = suggestions.map(({ id }) => id)
	return JSON.stringify([score, totalKeywords, matchedKeywords, fixIds])
}

/** Compares content, because a report that was just scored has no id yet. */
export function isSameReport(left: MatchReport, right: MatchReport): boolean {
	return getReportKey(left) === getReportKey(right)
}

interface ProjectScoreInput {
	score: number
	fixes: MatchSuggestion[]
}

export function projectScore({ score, fixes }: ProjectScoreInput): number {
	return toScore(score + sumPoints(fixes))
}

interface ScoreResumeMatchInput {
	resumeText: string
	jobDescription: string
}

/** Returns null when the job names too few known skills to score fairly. */
export function scoreResumeMatch({
	resumeText,
	jobDescription,
}: ScoreResumeMatchInput): MatchReport | null {
	const jobKeywords = extractJDKeywords(jobDescription)
	if (jobKeywords.length < MIN_JOB_KEYWORDS) return null

	const { matchedKeywords, missingKeywords, subscore } = matchKeywords(
		jobKeywords,
		resumeText,
	)
	const formatChecks = scoreParseability(resumeText)
	const totalWeight = jobKeywords.reduce((sum, { weight }) => sum + weight, 0)

	const keywordSuggestions = missingKeywords
		.slice()
		.sort((left, right) => {
			if (left.isRequired !== right.isRequired) {
				return left.isRequired ? -1 : 1
			}
			return right.weight - left.weight
		})
		.map((keyword) => mapKeywordToSuggestion({ keyword, totalWeight }))
	const formatSuggestions = formatChecks
		.filter(({ passed }) => !passed)
		.map(mapFailedCheckToSuggestion)
		.sort((left, right) => right.points - left.points)
	const suggestions = [...keywordSuggestions, ...formatSuggestions]

	const score =
		subscore * KEYWORD_SHARE + structuralScore(formatChecks) * FORMAT_SHARE

	return {
		score: toScore(score),
		matchedKeywords: matchedKeywords.map(({ term }) => term),
		totalKeywords: jobKeywords.length,
		suggestions,
	}
}
