import { countHiringSegments, listTopHiringCompanies } from "@/lib/blog-hiring/api"
import { getWindowBefore } from "@/lib/blog-hiring/editions"
import { HIRING_REGION, HIRING_SEGMENT } from "@/lib/blog-hiring/types"
import { EDGE_FUNCTIONS } from "@/lib/constants"
import { invokeEdgeFunction } from "@/lib/edge-function"
import { supabase } from "@/lib/supabase"
import type { Tables } from "@/types/database"

export type RedditMarketingWeekRow = Tables<"reddit_marketing_week">
export type RedditMarketingPostRow = Tables<"reddit_marketing_post">

export const REDDIT_MARKETING_SLOTS = [
	"monday",
	"wednesday",
	"friday",
	"sunday",
] as const

export type RedditMarketingSlot =
	(typeof REDDIT_MARKETING_SLOTS)[number]

export const REDDIT_MARKETING_SLOT_META: Record<
	RedditMarketingSlot,
	{ label: string; blurb: string }
> = {
	monday: {
		label: "Monday",
		blurb: "Hiring report summary + new-grad opinion",
	},
	wednesday: {
		label: "Wednesday",
		blurb: "Apply-advice story (no promo)",
	},
	friday: {
		label: "Friday",
		blurb: "Real vs fake jobs story (no promo)",
	},
	sunday: {
		label: "Sunday",
		blurb: "Soft ApplyJet promo (home sub only)",
	},
}

const SLOT_ORDER: Record<RedditMarketingSlot, number> = {
	monday: 0,
	wednesday: 1,
	friday: 2,
	sunday: 3,
}

/** Monday (UTC) for the week containing `date`. */
export function getMarketingWeekStart(date = new Date()): string {
	const utc = new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	)
	const day = utc.getUTCDay()
	const diff = day === 0 ? -6 : 1 - day
	utc.setUTCDate(utc.getUTCDate() + diff)
	return utc.toISOString().slice(0, 10)
}

export function formatMarketingWeekRange(weekStart: string): string {
	const start = new Date(`${weekStart}T00:00:00.000Z`)
	const end = new Date(start)
	end.setUTCDate(end.getUTCDate() + 6)
	const fmt = new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	})
	return `${fmt.format(start)} – ${fmt.format(end)}`
}

export function sortMarketingPosts(
	posts: RedditMarketingPostRow[],
): RedditMarketingPostRow[] {
	return [...posts].sort(
		(a, b) =>
			(SLOT_ORDER[a.slot as RedditMarketingSlot] ?? 99) -
			(SLOT_ORDER[b.slot as RedditMarketingSlot] ?? 99),
	)
}

export async function fetchMarketingWeek(
	weekStart: string,
): Promise<{
	week: RedditMarketingWeekRow | null
	posts: RedditMarketingPostRow[]
}> {
	const { data: week, error: weekError } = await supabase
		.from("reddit_marketing_week")
		.select("*")
		.eq("week_start", weekStart)
		.maybeSingle()

	if (weekError) {
		console.error("Something went wrong loading marketing week:", weekError)
		throw new Error(weekError.message)
	}
	if (!week) return { week: null, posts: [] }

	const { data: posts, error: postsError } = await supabase
		.from("reddit_marketing_post")
		.select("*")
		.eq("week_id", week.id)

	if (postsError) {
		console.error("Something went wrong loading marketing posts:", postsError)
		throw new Error(postsError.message)
	}

	return { week, posts: sortMarketingPosts(posts ?? []) }
}

/** Short hiring snapshot for Monday's generator input. */
export async function buildHiringNotesForMarketing(): Promise<string> {
	try {
		const editionEnd = new Date()
		const thisWeek = getWindowBefore({ end: editionEnd, days: 7 })
		const [usCounts, caCounts, usCompanies, caCompanies] = await Promise.all([
			countHiringSegments({ region: HIRING_REGION.us, window: thisWeek }),
			countHiringSegments({ region: HIRING_REGION.canada, window: thisWeek }),
			listTopHiringCompanies({
				segment: HIRING_SEGMENT.entryLevel,
				region: HIRING_REGION.us,
				window: thisWeek,
				limit: 5,
			}),
			listTopHiringCompanies({
				segment: HIRING_SEGMENT.entryLevel,
				region: HIRING_REGION.canada,
				window: thisWeek,
				limit: 5,
			}),
		])

		const lines = [
			`Window: ${thisWeek.since.slice(0, 10)} to ${thisWeek.until.slice(0, 10)} (UTC)`,
			`US postings — all: ${usCounts.all}, entry-level: ${usCounts.entryLevel}, internships: ${usCounts.internship}, remote: ${usCounts.remote}`,
			`Canada postings — all: ${caCounts.all}, entry-level: ${caCounts.entryLevel}, internships: ${caCounts.internship}, remote: ${caCounts.remote}`,
			`Top US entry-level companies: ${
				usCompanies
					.map((company) => `${company.name} (${company.postingCount})`)
					.join("; ") || "n/a"
			}`,
			`Top Canada entry-level companies: ${
				caCompanies
					.map((company) => `${company.name} (${company.postingCount})`)
					.join("; ") || "n/a"
			}`,
			"Frame the Monday post for new grads / early-career seekers.",
		]
		return lines.join("\n")
	} catch (error) {
		console.error("Something went wrong building hiring notes:", error)
		return ""
	}
}

interface GenerateWeekResult {
	week: { id: number; week_start: string; status: string }
	posts: RedditMarketingPostRow[]
	generated: boolean
}

export async function generateMarketingWeek(options: {
	weekStart: string
	force?: boolean
}): Promise<GenerateWeekResult> {
	const hiringNotes = await buildHiringNotesForMarketing()
	const result = await invokeEdgeFunction<GenerateWeekResult>(
		EDGE_FUNCTIONS.generateRedditMarketingWeek,
		{
			weekStart: options.weekStart,
			hiringNotes,
			force: options.force ?? false,
		},
	)

	if (!result.ok) {
		throw new Error(result.message)
	}
	if (!result.data?.week || !result.data.posts) {
		throw new Error("Marketing week response was empty")
	}

	return {
		...result.data,
		posts: sortMarketingPosts(result.data.posts),
	}
}

export async function updateMarketingPost(
	postId: number,
	patch: Partial<
		Pick<
			RedditMarketingPostRow,
			| "title"
			| "body"
			| "subreddit"
			| "subreddit_note"
			| "status"
			| "permalink"
			| "quality_note"
		>
	>,
): Promise<RedditMarketingPostRow> {
	const { data, error } = await supabase
		.from("reddit_marketing_post")
		.update({
			...patch,
			updated_at: new Date().toISOString(),
		})
		.eq("id", postId)
		.select("*")
		.single()

	if (error) {
		console.error("Something went wrong updating marketing post:", error)
		throw new Error(error.message)
	}
	if (!data) throw new Error("Marketing post was not updated")
	return data
}

export async function markMarketingPostPosted(
	postId: number,
	permalink?: string,
): Promise<RedditMarketingPostRow> {
	return updateMarketingPost(postId, {
		status: "posted",
		permalink: permalink?.trim() || null,
	})
}
