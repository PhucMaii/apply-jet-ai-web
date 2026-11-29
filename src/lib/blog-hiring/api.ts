import type {
	HiringCompany,
	HiringJob,
	HiringRegion,
	HiringSegment,
	KeywordCount,
	LocationCount,
	SegmentCounts,
	TimeWindow,
} from "@/lib/blog-hiring/types"
import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database"

type Rpc = Database["public"]["Functions"]
type JobRow = Rpc["blog_list_jobs"]["Returns"][number]
type CompanyRow = Rpc["blog_top_companies"]["Returns"][number]
type KeywordRow = Rpc["blog_keyword_counts"]["Returns"][number]
type LocationRow = Rpc["blog_top_locations"]["Returns"][number]
type SegmentCountsRow = Rpc["blog_segment_counts"]["Returns"][number]

const UNKNOWN_COMPANY = "Company not listed"

function formatCompanySlug(slug: string): string {
	return slug
		.split(/[-_]+/)
		.filter(Boolean)
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(" ")
}

function getCompanyDisplayName(
	name: string | null,
	slug: string | null,
): string {
	if (name?.trim()) return name.trim()
	if (slug?.trim()) return formatCompanySlug(slug.trim())
	return UNKNOWN_COMPANY
}

function mapJobRowToHiringJob(row: JobRow): HiringJob {
	return {
		id: row.id,
		title: row.title,
		location: row.location,
		companyName: getCompanyDisplayName(row.company_name, row.company_slug),
		applyUrl: row.apply_url,
		descriptionHtml: row.description_html,
		listedAt: row.listed_at,
		closedAt: row.closed_at,
	}
}

function mapCompanyRowToHiringCompany(row: CompanyRow): HiringCompany {
	return {
		name: getCompanyDisplayName(row.company_name, row.company_slug),
		postingCount: Number(row.posting_count),
		sampleTitles: row.sample_titles ?? [],
	}
}

function mapKeywordRowToKeywordCount(row: KeywordRow): KeywordCount {
	return {
		keyword: row.keyword,
		postingCount: Number(row.posting_count),
		sampleSize: Number(row.sample_size),
	}
}

function mapLocationRowToLocationCount(row: LocationRow): LocationCount {
	return {
		location: row.location,
		postingCount: Number(row.posting_count),
	}
}

function mapSegmentCountsRow(row: SegmentCountsRow): SegmentCounts {
	return {
		all: Number(row.all_count),
		entryLevel: Number(row.entry_level_count),
		internship: Number(row.internship_count),
		remote: Number(row.remote_count),
	}
}

function ensureRpcSuccess<T>(
	result: { data: T | null; error: { message: string } | null },
	rpcName: string,
): T {
	if (result.error) {
		throw new Error(`${rpcName} failed: ${result.error.message}`)
	}
	if (result.data === null) {
		throw new Error(`${rpcName} returned no data`)
	}
	return result.data
}

export interface ListHiringJobsInput {
	segment: HiringSegment
	region: HiringRegion
	window: TimeWindow
	/** `|`-separated location spellings. */
	location?: string
	companySlugs?: readonly string[]
	/** Matched on the title only. */
	titleKeyword?: string
	/** Matched on the title and description. */
	keyword?: string
	limit: number
}

export async function listHiringJobs(
	input: ListHiringJobsInput,
): Promise<HiringJob[]> {
	const result = await supabase.rpc("blog_list_jobs", {
		p_segment: input.segment,
		p_since: input.window.since,
		p_until: input.window.until,
		p_region: input.region,
		p_location: input.location,
		p_company_slugs: input.companySlugs ? [...input.companySlugs] : undefined,
		p_title_keyword: input.titleKeyword,
		p_keyword: input.keyword,
		p_limit: input.limit,
	})
	return ensureRpcSuccess(result, "blog_list_jobs").map(mapJobRowToHiringJob)
}

export interface HiringAggregateInput {
	segment: HiringSegment
	region: HiringRegion
	window: TimeWindow
	limit?: number
}

export async function listTopHiringCompanies(
	input: HiringAggregateInput,
): Promise<HiringCompany[]> {
	const result = await supabase.rpc("blog_top_companies", {
		p_segment: input.segment,
		p_since: input.window.since,
		p_until: input.window.until,
		p_region: input.region,
		p_limit: input.limit,
	})
	return ensureRpcSuccess(result, "blog_top_companies").map(
		mapCompanyRowToHiringCompany,
	)
}

export async function listTopHiringLocations(
	input: HiringAggregateInput,
): Promise<LocationCount[]> {
	const result = await supabase.rpc("blog_top_locations", {
		p_segment: input.segment,
		p_since: input.window.since,
		p_until: input.window.until,
		p_region: input.region,
		p_limit: input.limit,
	})
	return ensureRpcSuccess(result, "blog_top_locations").map(
		mapLocationRowToLocationCount,
	)
}

export interface CountKeywordsInput {
	field: "title" | "description"
	segment: HiringSegment
	region: HiringRegion
	window: TimeWindow
	keywords: readonly string[]
}

export async function countHiringKeywords(
	input: CountKeywordsInput,
): Promise<KeywordCount[]> {
	const result = await supabase.rpc("blog_keyword_counts", {
		p_field: input.field,
		p_segment: input.segment,
		p_since: input.window.since,
		p_until: input.window.until,
		p_keywords: [...input.keywords],
		p_region: input.region,
	})
	return ensureRpcSuccess(result, "blog_keyword_counts").map(
		mapKeywordRowToKeywordCount,
	)
}

export interface SegmentCountsInput {
	region: HiringRegion
	window: TimeWindow
}

/** Every segment's posting count from one scan of the window. */
export async function countHiringSegments(
	input: SegmentCountsInput,
): Promise<SegmentCounts> {
	const result = await supabase.rpc("blog_segment_counts", {
		p_since: input.window.since,
		p_until: input.window.until,
		p_region: input.region,
	})
	const [row] = ensureRpcSuccess(result, "blog_segment_counts")
	if (!row) throw new Error("blog_segment_counts returned no rows")
	return mapSegmentCountsRow(row)
}
