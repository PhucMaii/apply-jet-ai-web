import { EDGE_FUNCTIONS } from "@/lib/constants"
import { guessJobTitle } from "@/lib/resume-score/guess-job-title"
import {
	clearClaimToken,
	getClaimToken,
	getOrCreateClaimToken,
} from "@/lib/resume-score/visitor-storage"
import { supabase } from "@/lib/supabase"
import type { MatchReport, SavedMatch } from "@/types/resume-score"

export interface SaveMatchInput {
	anonId: string | null
	resumeFile: File | null
	resumeText: string
	jobDescription: string
	report: MatchReport
}

const MATCH_LOCK = "applyjet-visitor-match"

/**
 * Runs saves and claims one at a time, across tabs too. A claim that overlapped
 * a save would drop the token before the new match could be claimed with it.
 */
async function runExclusively(task: () => Promise<void>): Promise<void> {
	await navigator.locks.request(MATCH_LOCK, task)
}

async function uploadMatch({
	resumeFile,
	...match
}: SaveMatchInput): Promise<void> {
	const body = new FormData()
	body.append(
		"match",
		JSON.stringify({
			...match,
			claimToken: getOrCreateClaimToken(),
			jobTitle: guessJobTitle(match.jobDescription),
		}),
	)
	if (resumeFile) body.append("file", resumeFile)

	const { error } = await supabase.functions.invoke(
		EDGE_FUNCTIONS.saveVisitorMatch,
		{ body },
	)
	if (error) throw error
}

export function saveVisitorMatch(input: SaveMatchInput): Promise<void> {
	return runExclusively(() => uploadMatch(input))
}

async function claimPendingMatches(): Promise<void> {
	const claimToken = getClaimToken()
	if (!claimToken) return

	const { data, error } = await supabase.functions.invoke<{
		claimedCount: number
	}>(EDGE_FUNCTIONS.claimVisitorMatch, { body: { claimToken } })
	if (error) throw error

	const hasClaimed = (data?.claimedCount ?? 0) > 0
	if (hasClaimed) clearClaimToken()
}

/** Moves this browser's visitor matches to the signed-in user. */
export function claimVisitorMatches(): Promise<void> {
	return runExclusively(claimPendingMatches)
}

export async function fetchLatestMatch(
	userId: string,
): Promise<SavedMatch | null> {
	const { data, error } = await supabase
		.from("visitor_matches")
		.select("id, application_id, job_title, report")
		.eq("user_id", userId)
		.order("created_at", { ascending: false })
		.limit(1)
		.maybeSingle()
	if (error) throw error
	if (!data) return null

	return {
		id: data.id,
		applicationId: data.application_id,
		jobTitle: data.job_title,
		report: data.report as MatchReport,
	}
}
