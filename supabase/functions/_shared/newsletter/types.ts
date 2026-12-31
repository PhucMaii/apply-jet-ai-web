import type { RoleKey } from "../job-data/role-keywords.ts"
import type { InterestSource } from "./interest.ts"

/** A posting with its facts already worked out by the nightly preparation. */
export interface PreparedJob {
	id: number
	title: string
	company: string
	companyKey: string
	/** The role group the title belongs to, or null for any other work. */
	roleKey: RoleKey | null
	/** Null when the posting names only a country, a province or remote work. */
	city: string | null
	isRemote: boolean
	skills: string[]
	minYears: number | null
	isJunior: boolean
	/** English, a real opening, and no second language needed. */
	isSuitable: boolean
	asksForDeepExperience: boolean
	hasDescription: boolean
	listedAt: string
	isOpen: boolean
}

export interface InterestSignal {
	/** The words searched for, or the title of the job opened or applied to. */
	title: string | null
	/** Only searches count: opening a job elsewhere is not a wish to move. */
	searchLocation: string | null
}

export interface Reader {
	userId: string | null
	email: string
	firstName: string | null
	targetRole: string | null
	summary: string | null
	city: string | null
	skills: string[]
	signals: InterestSignal[]
	recentJobIds: number[]
	/** The skill in this person's previous Friday email. */
	previousSkill: string | null
}

export interface IssueJob {
	id: number
	title: string
	company: string
	city: string
	listedAt: string
	minYears: number | null
	/** Skills named in the posting, split by what the reader has saved. */
	knownSkills: string[]
	otherSkills: string[]
}

export interface SkillCount {
	name: string
	count: number
}

export const CONTENT_KIND = {
	mondayPersonal: "monday-personal",
	mondayGeneral: "monday-general",
	fridayPersonal: "friday-personal",
	fridayGeneral: "friday-general",
} as const

export interface PersonalBasis {
	source: Exclude<InterestSource, "general">
	/** Plain role name used in sentences: "software", "registered nurse". */
	roleLabel: string
	city: string | null
	hasSkills: boolean
}

export interface MondayPersonalContent extends PersonalBasis {
	kind: typeof CONTENT_KIND.mondayPersonal
	poolSize: number
	/** Skills in the pool the reader has not saved, most requested first. */
	wantedSkills: string[]
	jobs: IssueJob[]
}

export interface MondayGeneralContent {
	kind: typeof CONTENT_KIND.mondayGeneral
	jobs: IssueJob[]
	cities: { name: string; count: number }[]
}

export interface FridayPersonalContent extends PersonalBasis {
	kind: typeof CONTENT_KIND.fridayPersonal
	skill: SkillCount
	postingCount: number
	knownSkills: SkillCount[]
	jobs: IssueJob[]
}

export interface FridayGeneralContent {
	kind: typeof CONTENT_KIND.fridayGeneral
	skill: SkillCount
	postingCount: number
	nextSkills: string[]
	/** True when the top skill was featured last time, so this is the next one. */
	isRunnerUp: boolean
	jobs: IssueJob[]
}

export type IssueContent =
	| MondayPersonalContent
	| MondayGeneralContent
	| FridayPersonalContent
	| FridayGeneralContent

export const SKIP_REASON = {
	tooFewJobs: "too_few_jobs",
	tooFewPostings: "too_few_postings",
	noCommonSkill: "no_common_skill",
	noConsent: "no_consent",
	stopped: "stopped",
	noReaders: "no_readers",
} as const
export type SkipReason = (typeof SKIP_REASON)[keyof typeof SKIP_REASON]

export type BuildResult =
	| { content: IssueContent; skipReason: null }
	| { content: null; skipReason: SkipReason }
