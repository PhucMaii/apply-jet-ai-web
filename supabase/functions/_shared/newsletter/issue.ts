import {
	foldText,
	isSeniorTitle,
	mergeCityCounts,
	wholeWords,
} from "../job-data/job-text.ts"
import { canonicalSkill } from "../job-data/job-skills.ts"
import { CAMPAIGN, type Campaign, NEWSLETTER } from "./config.ts"
import {
	findInterest,
	INTEREST_SOURCE,
	type Interest,
	type Role,
} from "./interest.ts"
import { getGeneralWindow, getPersonalWindow, type DateWindow } from "./schedule.ts"
import {
	type BuildResult,
	CONTENT_KIND,
	type IssueContent,
	type IssueJob,
	type PersonalBasis,
	type PreparedJob,
	type Reader,
	SKIP_REASON,
	type SkillCount,
	type SkipReason,
} from "./types.ts"

const MAX_SKILLS_PER_JOB = 3
const MAX_KNOWN_SKILLS = 3
const NEXT_SKILLS = 2
const MAX_WANTED_SKILLS = 20
const NO_CITY_LABEL = "Canada"
const REMOTE_LABEL = "Remote, Canada"
const MIN_TOKEN_LENGTH = 3
/** "accountant" and "accounting" share this many letters. */
const STEM_LENGTH = 6

const SCORE = {
	title: 5,
	knownSkill: 2,
	sameCity: 2,
	remote: 1,
	earlyCareer: 3,
	mostExperience: -4,
} as const
const EARLY_CAREER_YEARS = 2
/** "Software Engineer I" */
const FIRST_LEVEL = /\bI\b/

type PersonalInterest = Exclude<Interest, { source: "general" }>

function skip(skipReason: SkipReason): BuildResult {
	return { content: null, skipReason }
}

function isInWindow(job: PreparedJob, { since, until }: DateWindow): boolean {
	const listedAt = Date.parse(job.listedAt)
	return listedAt >= since.getTime() && listedAt < until.getTime()
}

function isNewer(a: PreparedJob, b: PreparedJob): number {
	return Date.parse(b.listedAt) - Date.parse(a.listedAt) || b.id - a.id
}

/** Keeps the first job of each company, so order the list best first. */
function takeOnePerCompany(
	jobs: readonly PreparedJob[],
	limit: number,
): PreparedJob[] {
	const seen = new Set<string>()
	return jobs.filter(({ companyKey }) => {
		if (seen.has(companyKey) || seen.size >= limit) return false
		seen.add(companyKey)
		return true
	})
}

function toIssueJob(job: PreparedJob, readerSkills: Set<string>): IssueJob {
	return {
		id: job.id,
		title: job.title,
		company: job.company,
		city: job.city ?? (job.isRemote ? REMOTE_LABEL : NO_CITY_LABEL),
		listedAt: job.listedAt,
		minYears: job.minYears,
		knownSkills: job.skills
			.filter((skill) => readerSkills.has(skill))
			.slice(0, MAX_SKILLS_PER_JOB),
		otherSkills: job.skills
			.filter((skill) => !readerSkills.has(skill))
			.slice(0, MAX_SKILLS_PER_JOB),
	}
}

/** How many postings name each skill, most requested first. */
function countSkills(jobs: readonly PreparedJob[]): SkillCount[] {
	const counts = new Map<string, number>()
	for (const skill of jobs.flatMap((job) => [...new Set(job.skills)])) {
		counts.set(skill, (counts.get(skill) ?? 0) + 1)
	}
	return [...counts]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

function isSameRole(
	job: PreparedJob,
	{ key }: Role,
	phrasePattern: RegExp,
): boolean {
	return key !== null && job.roleKey === key ||
		phrasePattern.test(foldText(job.title))
}

function isWithinReach(job: PreparedJob, phrasePattern: RegExp): boolean {
	// A manager's own title must not count as "too senior" for that manager.
	const restOfTitle = foldText(job.title).replace(phrasePattern, " ")
	return job.isOpen &&
		job.isSuitable &&
		!job.asksForDeepExperience &&
		(job.minYears ?? 0) <= NEWSLETTER.maxYearsExperience &&
		!isSeniorTitle(restOfTitle)
}

const getStem = (word: string) => word.slice(0, STEM_LENGTH)

function getTitleScore(title: string, phrase: string): number {
	const words = phrase.split(" ").filter((word) =>
		word.length >= MIN_TOKEN_LENGTH
	)
	if (words.length === 0) return 0
	const titleStems = new Set(
		foldText(title).split(/[^\p{L}\p{N}]+/u).map(getStem),
	)
	const matched = words.filter((word) => titleStems.has(getStem(word))).length
	return SCORE.title * matched / words.length
}

function getFitScore(
	job: PreparedJob,
	{ role, city }: PersonalInterest,
	readerSkills: Set<string>,
): number {
	const known = job.skills.filter((skill) => readerSkills.has(skill)).length
	const isEarlyCareer = job.isJunior || FIRST_LEVEL.test(job.title) ||
		(job.minYears !== null && job.minYears <= EARLY_CAREER_YEARS)
	const place = city !== null && job.city === city
		? SCORE.sameCity
		: job.isRemote
		? SCORE.remote
		: 0
	return getTitleScore(job.title, role.phrase) +
		known * SCORE.knownSkill +
		place +
		(isEarlyCareer ? SCORE.earlyCareer : 0) +
		(job.minYears === NEWSLETTER.maxYearsExperience ? SCORE.mostExperience : 0)
}

interface PersonalPool {
	basis: PersonalBasis
	readerSkills: Set<string>
	/** Every posting for the role, at all levels. */
	postings: PreparedJob[]
	/** Open jobs the reader could apply to and has not been sent, best first. */
	fits: PreparedJob[]
	skills: SkillCount[]
	checkedCount: number
}

function getPersonalPool(
	reader: Reader,
	interest: PersonalInterest,
	jobs: readonly PreparedJob[],
	sendDate: string,
): PersonalPool {
	const window = getPersonalWindow(sendDate)
	const phrasePattern = wholeWords(interest.role.phrase)
	const postings = jobs.filter((job) =>
		isInWindow(job, window) && isSameRole(job, interest.role, phrasePattern)
	)
	const readerSkills = new Set(reader.skills.map(canonicalSkill))
	const recentIds = new Set(reader.recentJobIds)
	const fits = postings
		.filter((job) => isWithinReach(job, phrasePattern) && !recentIds.has(job.id))
		.map((job) => ({ job, score: getFitScore(job, interest, readerSkills) }))
		.sort((a, b) => b.score - a.score || isNewer(a.job, b.job))
		.map(({ job }) => job)
	const checked = postings.filter((job) => job.hasDescription)
	return {
		basis: {
			source: interest.source,
			roleLabel: interest.role.label,
			city: interest.city,
			hasSkills: readerSkills.size > 0,
		},
		readerSkills,
		postings,
		fits,
		skills: countSkills(checked),
		checkedCount: checked.length,
	}
}

function buildPersonalMonday(pool: PersonalPool): BuildResult {
	const chosen = takeOnePerCompany(pool.fits, NEWSLETTER.maxJobs)
	if (chosen.length < NEWSLETTER.minJobs) return skip(SKIP_REASON.tooFewJobs)
	return {
		content: {
			...pool.basis,
			kind: CONTENT_KIND.mondayPersonal,
			poolSize: pool.postings.length,
			wantedSkills: pool.skills
				.map(({ name }) => name)
				.filter((name) => !pool.readerSkills.has(name))
				.slice(0, MAX_WANTED_SKILLS),
			jobs: chosen.map((job) => toIssueJob(job, pool.readerSkills)),
		},
		skipReason: null,
	}
}

function buildPersonalFriday(
	pool: PersonalPool,
	previousSkill: string | null,
): BuildResult {
	if (pool.checkedCount < NEWSLETTER.minPostings) {
		return skip(SKIP_REASON.tooFewPostings)
	}
	const skill = pool.skills.find(({ name, count }) =>
		!pool.readerSkills.has(name) &&
		name !== previousSkill &&
		count >= NEWSLETTER.minSkillPostings &&
		count / pool.checkedCount >= NEWSLETTER.minSkillShare
	)
	if (!skill) return skip(SKIP_REASON.noCommonSkill)
	const skillJobs = pool.fits.filter((job) => job.skills.includes(skill.name))
	return {
		content: {
			...pool.basis,
			kind: CONTENT_KIND.fridayPersonal,
			skill,
			postingCount: pool.checkedCount,
			knownSkills: pool.skills
				.filter(({ name }) => pool.readerSkills.has(name))
				.slice(0, MAX_KNOWN_SKILLS),
			jobs: takeOnePerCompany(skillJobs, NEWSLETTER.maxSkillJobs)
				.map((job) => toIssueJob(job, pool.readerSkills)),
		},
		skipReason: null,
	}
}

function buildGeneralMonday(
	reader: Reader,
	posted: readonly PreparedJob[],
): BuildResult {
	const open = posted.filter((job) =>
		job.isJunior && job.isOpen && job.isSuitable &&
		!reader.recentJobIds.includes(job.id)
	)
	const chosen = takeOnePerCompany(open.sort(isNewer), NEWSLETTER.maxJobs)
	if (chosen.length < NEWSLETTER.minJobs) return skip(SKIP_REASON.tooFewJobs)
	return {
		content: {
			kind: CONTENT_KIND.mondayGeneral,
			jobs: chosen.map((job) => toIssueJob(job, new Set())),
			cities: mergeCityCounts(
				posted.map(({ city }) => ({ location: city, count: 1 })),
			).slice(0, NEWSLETTER.topCities),
		},
		skipReason: null,
	}
}

function buildGeneralFriday(
	reader: Reader,
	posted: readonly PreparedJob[],
): BuildResult {
	const checked = posted.filter((job) => job.isJunior && job.hasDescription)
	if (checked.length < NEWSLETTER.minPostings) {
		return skip(SKIP_REASON.tooFewPostings)
	}
	const ranked = countSkills(checked)
	const isRunnerUp = ranked.length > 0 && ranked[0].name === reader.previousSkill
	const [skill, ...next] = isRunnerUp ? ranked.slice(1) : ranked
	if (!skill || skill.count < NEWSLETTER.minSkillPostings) {
		return skip(SKIP_REASON.noCommonSkill)
	}
	const skillJobs = checked
		.filter((job) =>
			job.isOpen && job.isSuitable && job.skills.includes(skill.name) &&
			!reader.recentJobIds.includes(job.id)
		)
		.sort(isNewer)
	return {
		content: {
			kind: CONTENT_KIND.fridayGeneral,
			skill,
			postingCount: checked.length,
			nextSkills: next.slice(0, NEXT_SKILLS).map(({ name }) => name),
			isRunnerUp,
			jobs: takeOnePerCompany(skillJobs, NEWSLETTER.maxSkillJobs)
				.map((job) => toIssueJob(job, new Set())),
		},
		skipReason: null,
	}
}

/** Chooses one reader's content, or says why there is nothing worth sending. */
export function buildContent(
	campaign: Campaign,
	reader: Reader,
	jobs: readonly PreparedJob[],
	sendDate: string,
): BuildResult {
	const interest = findInterest(reader)
	if (interest.source === INTEREST_SOURCE.general) {
		const window = getGeneralWindow(sendDate)
		const posted = jobs.filter((job) => isInWindow(job, window))
		return campaign === CAMPAIGN.monday
			? buildGeneralMonday(reader, posted)
			: buildGeneralFriday(reader, posted)
	}
	const pool = getPersonalPool(reader, interest, jobs, sendDate)
	return campaign === CAMPAIGN.monday
		? buildPersonalMonday(pool)
		: buildPersonalFriday(pool, reader.previousSkill)
}

/**
 * Drops jobs that closed after the preview. The templates count from `jobs`,
 * so the subject and sentences stay correct.
 */
export function removeClosedJobs(
	content: IssueContent,
	openJobIds: ReadonlySet<number>,
): BuildResult {
	const jobs = content.jobs.filter(({ id }) => openJobIds.has(id))
	const needsJobs = content.kind === CONTENT_KIND.mondayPersonal ||
		content.kind === CONTENT_KIND.mondayGeneral
	return needsJobs && jobs.length < NEWSLETTER.minJobs
		? skip(SKIP_REASON.tooFewJobs)
		: { content: { ...content, jobs }, skipReason: null }
}
