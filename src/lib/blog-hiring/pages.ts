import { TOP_TECH_COMPANY_SLUGS } from "@/lib/blog-hiring/config"
import { DAYS_PER_WEEK } from "@/lib/blog-hiring/editions"
import {
	ROLE_CATEGORIES,
	type RoleCategory,
	type RolePageSlug,
} from "@/lib/blog-hiring/roles"
import {
	HIRING_SEGMENT,
	type HiringCadence,
	type HiringSegment,
} from "@/lib/blog-hiring/types"

export const HIRING_PAGE_SLUG = {
	entryLevel: "entry-level-jobs",
	remote: "remote-jobs",
	topTech: "top-tech-company-jobs",
	cityToday: "entry-level-jobs-today",
	newGradCompanies: "who-is-hiring-new-grads",
	postingDecoded: "job-posting-decoded",
	weeklyReport: "weekly-hiring-report",
	skillOfWeek: "skill-of-the-week",
} as const

export type HiringPageSlug =
	| (typeof HIRING_PAGE_SLUG)[keyof typeof HIRING_PAGE_SLUG]
	| RolePageSlug

/** "series" pages are the editorial formats; "role" pages list one job family. */
export type HiringPageGroup = "series" | "role"

export type HiringPageKind =
	| "recentJobs"
	| "cityToday"
	| "newGradCompanies"
	| "postingDecoded"
	| "weeklyReport"
	| "skillOfWeek"

export interface RecentJobsConfig {
	segment: HiringSegment
	days: number
	limit: number
	companySlugs?: readonly string[]
	titleKeyword?: string
}

interface HiringPageCommon {
	slug: HiringPageSlug
	group: HiringPageGroup
	cadence: HiringCadence
	/** `{city}` is replaced on the city page. */
	title: string
	seoTitle: string
	seoDescription: string
	summary: string
	intro: readonly string[]
	relatedPostSlugs: readonly string[]
}

export type HiringPage =
	| (HiringPageCommon & { kind: "recentJobs"; recentJobs: RecentJobsConfig })
	| (HiringPageCommon & { kind: Exclude<HiringPageKind, "recentJobs"> })

const RECENT_LIST_LIMIT = 10
const TWO_WEEKS_DAYS = 2 * DAYS_PER_WEEK

export const SERIES_HIRING_PAGES: readonly HiringPage[] = [
	{
		slug: HIRING_PAGE_SLUG.entryLevel,
		group: "series",
		kind: "recentJobs",
		cadence: "daily",
		recentJobs: {
			segment: HIRING_SEGMENT.entryLevel,
			days: DAYS_PER_WEEK,
			limit: RECENT_LIST_LIMIT,
		},
		title: "Latest entry-level jobs in Canada and the US",
		seoTitle: "Entry-Level Jobs in Canada & the US, Updated Daily | ApplyJet",
		seoDescription:
			"The newest entry-level, junior, new-grad and internship jobs in Canada and the US from the last 7 days, refreshed daily from real company hiring systems.",
		summary:
			"The newest junior, new-grad and internship roles in Canada and the US.",
		intro: [
			"These are the most recently posted entry-level roles in the ApplyJet job feed from the last seven days, Canada first, then the United States. We pull postings straight from company applicant tracking systems, so every listing links to a real, open role.",
			"We count a job as entry-level when its title says so: intern, junior, new grad, graduate, associate, apprentice, trainee or entry-level, and nothing senior. Early applicants get read first, so apply while these are fresh.",
		],
		relatedPostSlugs: [
			"entry-level-jobs-that-require-experience",
			"how-to-tailor-your-resume-to-a-job-description",
			"how-many-jobs-to-apply-to-per-week",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.remote,
		group: "series",
		kind: "recentJobs",
		cadence: "daily",
		recentJobs: {
			segment: HIRING_SEGMENT.remote,
			days: DAYS_PER_WEEK,
			limit: RECENT_LIST_LIMIT,
		},
		title: "New remote jobs in Canada and the US",
		seoTitle: "Remote Jobs in Canada & the US, Updated Daily | ApplyJet",
		seoDescription:
			"The newest remote jobs open to people in Canada and the United States, posted in the last 7 days and pulled from real company hiring systems. Updated daily.",
		summary: "The newest remote roles open in Canada and the US.",
		intro: [
			"Remote roles attract applicants from everywhere, which means the first few days after posting matter more than usual. This list shows the newest remote postings in our feed from the past week, split into roles open in Canada and roles open in the United States.",
			"A job lands here when its location or title says remote and the location names the country, a province or state, or a city there. Always check the posting for time-zone or residency limits.",
		],
		relatedPostSlugs: [
			"fake-job-postings-and-ghost-jobs",
			"how-to-tailor-your-resume-to-a-job-description",
			"how-many-jobs-to-apply-to-per-week",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.topTech,
		group: "series",
		kind: "recentJobs",
		cadence: "daily",
		recentJobs: {
			segment: HIRING_SEGMENT.all,
			days: TWO_WEEKS_DAYS,
			limit: RECENT_LIST_LIMIT,
			companySlugs: TOP_TECH_COMPANY_SLUGS,
		},
		title: "New jobs at top tech companies",
		seoTitle: "Top Tech Company Jobs in Canada & the US | ApplyJet",
		seoDescription:
			"Fresh openings in Canada and the US at Shopify, OpenAI, Anthropic, Stripe, Airbnb, Figma and other top tech companies from the last 14 days. Updated daily.",
		summary:
			"Fresh openings at OpenAI, Anthropic, Stripe, Airbnb, Figma and more.",
		intro: [
			"Big-name tech companies get flooded with applications, so timing and tailoring both matter. These are the newest openings from the last two weeks at well-known tech employers we track, including Shopify, OpenAI, Anthropic, Stripe, Airbnb and Figma, with Canadian roles listed first.",
			"Google, Meta, Apple, Amazon and Netflix run their own career sites, which our feed doesn't cover yet, so you won't see them here.",
		],
		relatedPostSlugs: [
			"how-recruiters-use-ai-to-screen-resumes",
			"how-ats-scoring-works-in-2026-and-how-to-beat-it",
			"how-to-tailor-your-resume-to-a-job-description",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.cityToday,
		group: "series",
		kind: "cityToday",
		cadence: "daily",
		title: "5 new entry-level jobs in {city} today",
		seoTitle: "5 New Entry-Level Jobs in {city} Today | ApplyJet",
		seoDescription:
			"Five entry-level jobs in {city} posted in the last 24 hours, plus the week's new openings, from real company hiring systems. Apply while it's fresh.",
		summary:
			"Five fresh entry-level roles from the last 24 hours, rotating city daily.",
		intro: [
			"Every day we feature one city and list up to five entry-level roles posted there in the last 24 hours, plus the rest of the week's new openings there. Applying in the first day or two puts you near the top of the recruiter's queue.",
			"We cover the biggest job markets in Canada—Toronto, Vancouver, Montréal, Ottawa, Calgary, Edmonton and more—and the United States. Pick a city below; each has its own page that refreshes daily.",
		],
		relatedPostSlugs: [
			"entry-level-jobs-that-require-experience",
			"how-many-jobs-to-apply-to-per-week",
			"how-to-tailor-your-resume-to-a-job-description",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.newGradCompanies,
		group: "series",
		kind: "newGradCompanies",
		cadence: "weekly",
		title: "Who's hiring new grads this week",
		seoTitle: "Who's Hiring New Grads This Week: Top Companies | ApplyJet",
		seoDescription:
			"The companies that posted the most entry-level, new-grad and internship jobs last week in Canada and the US, with sample roles. Updated every Monday.",
		summary: "Companies with the most new entry-level postings last week.",
		intro: [
			"A company posting one junior role might be backfilling. A company posting ten is building a class. This weekly list ranks employers by how many new entry-level, new-grad and internship postings they opened last week, in Canada and in the United States.",
			"Use it to decide where to spend your best, most tailored applications—and which recruiters are worth a follow-up message.",
		],
		relatedPostSlugs: [
			"entry-level-jobs-that-require-experience",
			"why-the-job-market-feels-so-hard",
			"how-many-jobs-to-apply-to-per-week",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.postingDecoded,
		group: "series",
		kind: "postingDecoded",
		cadence: "threePerWeek",
		title: "Posting decoded: what this job actually wants",
		seoTitle: "Job Posting Decoded: Keywords & a Tailored Bullet | ApplyJet",
		seoDescription:
			"We take one real entry-level job posting, pull out what they actually want, list the ATS keywords that matter, and write a tailored resume bullet you can adapt.",
		summary:
			"One real posting: what they want, the keywords, and a tailored bullet.",
		intro: [
			"Job descriptions are long, but most of the signal sits in a handful of lines. Three times a week we take one real, recently posted entry-level job and break it down: the requirements that matter, the keywords an ATS will look for, and a resume bullet tailored to it.",
			"Copy the method, not the bullet. Swap in your own project, tools and numbers.",
		],
		relatedPostSlugs: [
			"how-to-tailor-your-resume-to-a-job-description",
			"ats-myths-vs-facts",
			"how-ats-scoring-works-in-2026-and-how-to-beat-it",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.weeklyReport,
		group: "series",
		kind: "weeklyReport",
		cadence: "weekly",
		title: "Weekly hiring report",
		seoTitle: "Weekly Hiring Report: Roles, Cities & Top Skills | ApplyJet",
		seoDescription:
			"Every Monday: new job counts in Canada and the US, which roles grew or shrank, the top hiring cities in each country, and the most-requested skills.",
		summary: "Roles up or down, top cities and the most-requested skills.",
		intro: [
			"Every Monday we look back at the previous seven days of new postings in Canada and the United States and compare them with the week before: which role families gained share, which cities hired most in each country, and which skills showed up most in job descriptions.",
			"Role trends compare each family's share of postings, not raw counts, so a busy or quiet week doesn't skew the picture.",
		],
		relatedPostSlugs: [
			"why-the-job-market-feels-so-hard",
			"how-recruiters-use-ai-to-screen-resumes",
			"how-many-jobs-to-apply-to-per-week",
		],
	},
	{
		slug: HIRING_PAGE_SLUG.skillOfWeek,
		group: "series",
		kind: "skillOfWeek",
		cadence: "weekly",
		title: "Skill of the week",
		seoTitle: "Skill of the Week: Most-Requested Entry-Level Skill | ApplyJet",
		seoDescription:
			"The skill named most in last week's new entry-level jobs in Canada and the US, how it compares with the week before, and open roles asking for it.",
		summary: "The skill named most in last week's entry-level postings.",
		intro: [
			"Each Monday we scan last week's new entry-level postings in Canada and the US for the skills employers name most. The winner becomes the skill of the week, with real open roles that ask for it.",
			"If you have the skill, make sure your resume says so in the same words. If you don't, this tells you where a weekend of learning goes furthest.",
		],
		relatedPostSlugs: [
			"how-to-tailor-your-resume-to-a-job-description",
			"ats-myths-vs-facts",
			"should-you-use-ai-to-write-your-resume",
		],
	},
]

const ROLE_JOB_LIMIT = 10

function buildRolePage(role: RoleCategory): HiringPage {
	const noun = role.noun
	return {
		slug: role.pageSlug,
		group: "role",
		kind: "recentJobs",
		cadence: "daily",
		recentJobs: {
			segment: HIRING_SEGMENT.all,
			days: DAYS_PER_WEEK,
			limit: ROLE_JOB_LIMIT,
			titleKeyword: role.titleKeyword,
		},
		title: `New ${noun} jobs in Canada and the US`,
		seoTitle: `${role.seoLabel} Jobs in Canada & the US | ApplyJet`,
		seoDescription: `The newest ${noun} jobs in Canada and the United States, posted in the last 7 days at real companies. Refreshed daily—Canadian roles first.`,
		summary: `The newest ${noun} roles in Canada and the US this week.`,
		intro: [
			`These are the newest ${noun} jobs in the ApplyJet feed from the last seven days, with roles in Canada listed first and the United States second. Every listing comes straight from a company's own hiring system, so it links to a real, open role.`,
			`A job counts as ${noun} when its title matches the family: ${role.examples}. Apply in the first few days and tailor your resume to the posting's exact wording.`,
		],
		relatedPostSlugs: role.relatedPostSlugs,
	}
}

export const ROLE_HIRING_PAGES: readonly HiringPage[] =
	ROLE_CATEGORIES.map(buildRolePage)

export const HIRING_PAGES: readonly HiringPage[] = [
	...SERIES_HIRING_PAGES,
	...ROLE_HIRING_PAGES,
]

export function getHiringPage(slug: string): HiringPage | undefined {
	return HIRING_PAGES.find((page) => page.slug === slug)
}
