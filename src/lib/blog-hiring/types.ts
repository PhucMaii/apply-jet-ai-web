export const HIRING_SEGMENT = {
	all: "all",
	entryLevel: "entry_level",
	internship: "internship",
	remote: "remote",
} as const

export type HiringSegment = (typeof HIRING_SEGMENT)[keyof typeof HIRING_SEGMENT]

/** Matched on the posting's location text (see `blog_location_in_region`). */
export const HIRING_REGION = {
	any: "any",
	canada: "canada",
	us: "us",
	northAmerica: "north_america",
} as const

export type HiringRegion = (typeof HIRING_REGION)[keyof typeof HIRING_REGION]

export type HiringCountry = typeof HIRING_REGION.canada | typeof HIRING_REGION.us

export type HiringCadence = "daily" | "threePerWeek" | "weekly"

export interface TimeWindow {
	since: string
	until: string
}

export interface HiringJob {
	id: number
	title: string
	location: string | null
	companyName: string
	applyUrl: string
	descriptionHtml: string | null
	listedAt: string
	closedAt: string | null
}

export interface HiringCompany {
	name: string
	postingCount: number
	sampleTitles: string[]
}

export interface KeywordCount {
	keyword: string
	postingCount: number
	sampleSize: number
}

export interface SegmentCounts {
	all: number
	entryLevel: number
	internship: number
	remote: number
}

export interface LocationCount {
	location: string
	postingCount: number
}

export interface HiringCity {
	slug: string
	name: string
	country: HiringCountry
	/** `|`-separated location spellings, matched as whole words. */
	locationKeyword: string
}
