import { cleanCity, foldText, wholeWords } from "../job-data/job-text.ts"
import { ROLE_KEYWORDS, type RoleKey } from "../job-data/role-keywords.ts"
import { NEWSLETTER } from "./config.ts"
import type { Reader } from "./types.ts"

export const INTEREST_SOURCE = {
	activity: "activity",
	targetRole: "target-role",
	summary: "summary",
	general: "general",
} as const
export type InterestSource =
	(typeof INTEREST_SOURCE)[keyof typeof INTEREST_SOURCE]

const ROLE_LABELS: Record<RoleKey, string> = {
	software: "software",
	data: "data",
	finance: "finance",
	marketing: "marketing",
	sales: "sales",
	support: "customer support",
	design: "design",
	operations: "operations",
}

const ROLE_KEYS = Object.keys(ROLE_KEYWORDS) as RoleKey[]
const MIN_PHRASE_LENGTH = 3
const MAX_PHRASE_LENGTH = 60

/** Words about level or contract, not about the kind of work. */
const LEVEL_WORDS =
	/(?<![\p{L}\p{N}])(senior|sr|junior|jr|intermediate|entry[- ]level|new[- ]grad(uate)?|lead|principal|staff|intern(ship)?|co-?op|trainee|contract|part[- ]time|full[- ]time|remote|hybrid|jobs?|roles?|positions?|i{1,3}|iv|\d+)(?![\p{L}\p{N}])\.?/giu

export interface Role {
	/** Same id means the same kind of work, for counting signals. */
	id: string
	label: string
	/** The reader's own words without the level: "software developer". */
	phrase: string
	/** Null when the role is outside the groups and matches on its own words. */
	key: RoleKey | null
}

interface RoleMatch {
	key: RoleKey
	start: number
	end: number
}

function findRoleKey(phrase: string): RoleKey | null {
	const matches = ROLE_KEYS.flatMap((key): RoleMatch[] => {
		const found = [...phrase.matchAll(
			wholeWords(foldText(ROLE_KEYWORDS[key].titleKeyword), "giu"),
		)]
		const last = found.at(-1)
		return last ? [{
			key,
			start: last.index,
			end: last.index + last[0].length,
		}] : []
	})
	// English job titles end with the kind of work: "marketing data analyst".
	return matches.sort((a, b) => b.end - a.end || a.start - b.start)[0]?.key ??
		null
}

/** The job itself, without what follows it: "Designer - Communications". */
function getMainTitle(title: string): string {
	return title.split(/[(|/,–—]|\s-\s/)[0]
}

/** The role group a job title belongs to, judged by the job itself first. */
export function findTitleRoleKey(title: string): RoleKey | null {
	return findRoleKey(foldText(getMainTitle(title))) ??
		findRoleKey(foldText(title))
}

/** "Junior Software Developer (Toronto)" → the software role. */
export function resolveRole(text: string | null | undefined): Role | null {
	const phrase = foldText(
		getMainTitle(text ?? "").replace(LEVEL_WORDS, " "),
	).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}+#]+$/gu, "")
	if (phrase.length < MIN_PHRASE_LENGTH || phrase.length > MAX_PHRASE_LENGTH) {
		return null
	}
	const key = findRoleKey(phrase)
	return key
		? {
			id: key,
			label: ROLE_LABELS[key],
			phrase,
			key,
		}
		: { id: `title:${phrase}`, label: phrase, phrase, key: null }
}

/** The value that appears most, or null when two are tied for first place. */
function findClearWinner(
	values: readonly string[],
): { value: string; count: number } | null {
	const counts = new Map<string, number>()
	for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
	const [first, second] = [...counts].sort((a, b) => b[1] - a[1])
	if (!first || first[1] === second?.[1]) return null
	return { value: first[0], count: first[1] }
}

function findRoleFromActivity(reader: Reader): Role | null {
	const roles = reader.signals.flatMap(({ title }) => resolveRole(title) ?? [])
	const winner = findClearWinner(roles.map((role) => role.id))
	const minSignals = resolveRole(reader.targetRole)
		? NEWSLETTER.minSignalsToOverrideRole
		: 1
	if (!winner || winner.count < minSignals) return null
	const sameRole = roles.filter((role) => role.id === winner.value)
	const phrase = findClearWinner(sameRole.map((role) => role.phrase))?.value
	return sameRole.find((role) => role.phrase === phrase) ?? sameRole[0]
}

/** Uses a summary only when it points at one kind of work. */
function findRoleFromSummary(summary: string | null): Role | null {
	if (!summary) return null
	const text = foldText(summary)
	const mentions = ROLE_KEYS.flatMap((key) =>
		[...text.matchAll(
			wholeWords(foldText(ROLE_KEYWORDS[key].titleKeyword), "giu"),
		)].map(({ 0: phrase }) => ({ key, phrase }))
	)
	const winner = findClearWinner(mentions.map(({ key }) => key))
	return resolveRole(mentions.find(({ key }) => key === winner?.value)?.phrase)
}

export type Interest =
	| { source: typeof INTEREST_SOURCE.general; role: null; city: null }
	| {
		source: Exclude<InterestSource, typeof INTEREST_SOURCE.general>
		role: Role
		city: string | null
	}

/** Activity first, then the saved target role, then the profile summary. */
export function findInterest(reader: Reader): Interest {
	const searchedCities = reader.signals.flatMap(({ searchLocation }) =>
		cleanCity(searchLocation) ?? []
	)
	const city = findClearWinner(searchedCities)?.value ?? cleanCity(reader.city)

	const activityRole = findRoleFromActivity(reader)
	if (activityRole) {
		return { source: INTEREST_SOURCE.activity, role: activityRole, city }
	}
	const targetRole = resolveRole(reader.targetRole)
	if (targetRole) {
		return { source: INTEREST_SOURCE.targetRole, role: targetRole, city }
	}
	const summaryRole = findRoleFromSummary(reader.summary)
	if (summaryRole) {
		return { source: INTEREST_SOURCE.summary, role: summaryRole, city }
	}
	return { source: INTEREST_SOURCE.general, role: null, city: null }
}
