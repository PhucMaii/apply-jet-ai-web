import type { MatchReport } from "@/types/resume-score"

/** Survives until claimed, so confirming an email later still works. */
const CLAIM_TOKEN_KEY = "applyjet_match_claim_token"
/** Tab-only, so the score survives a trip to signup or Google and back. */
const REPORT_KEY = "applyjet_match_report"

export function getClaimToken(): string | null {
	return localStorage.getItem(CLAIM_TOKEN_KEY)
}

export function getOrCreateClaimToken(): string {
	const existing = getClaimToken()
	if (existing) return existing
	const token = crypto.randomUUID()
	localStorage.setItem(CLAIM_TOKEN_KEY, token)
	return token
}

export function clearClaimToken(): void {
	localStorage.removeItem(CLAIM_TOKEN_KEY)
}

function isMatchReport(value: unknown): value is MatchReport {
	const report = value as Partial<MatchReport> | null
	return (
		typeof report?.score === "number" &&
		typeof report.totalKeywords === "number" &&
		Array.isArray(report.matchedKeywords) &&
		Array.isArray(report.suggestions)
	)
}

export function loadTabReport(): MatchReport | null {
	const stored = sessionStorage.getItem(REPORT_KEY)
	if (!stored) return null
	try {
		const report: unknown = JSON.parse(stored)
		return isMatchReport(report) ? report : null
	} catch {
		return null
	}
}

export function saveTabReport(report: MatchReport): void {
	sessionStorage.setItem(REPORT_KEY, JSON.stringify(report))
}

export function clearTabReport(): void {
	sessionStorage.removeItem(REPORT_KEY)
}

/** Keeps the next person on a shared browser from getting this data. */
export function clearVisitorData(): void {
	clearClaimToken()
	clearTabReport()
}
