import { foldText, wholeWords } from "./job-text.ts"
import { SKILL_ENTRIES } from "./skill-entries.ts"

/** Spellings that are also ordinary words: "go", "excel", "rest". */
const EVERYDAY_WORDS = new Set([
	"access", "agile", "ai", "c", "chef", "design", "excel", "express", "flask",
	"go", "js", "less", "linear", "make", "ml", "next", "notion", "outlook",
	"pm", "puppet", "qa", "r", "render", "rest", "ruby", "rust", "sas", "slack",
	"spark", "spring", "support", "swift", "teams", "testing", "ts", "ui", "ux",
	"word",
])

/** Too broad to help anyone improve a resume. */
const BROAD_SKILLS = new Set([
	"API", "Accounting", "Data Analysis", "Logistics", "Onboarding",
	"Patient Care", "Recruiting", "Sales", "Supply Chain", "Testing",
])

/** Counted only with a capital: "Excel", not "excel at"; "Vue", not "en vue de". */
const CAPITALISED_SPELLINGS: Record<string, readonly string[]> = {
	Excel: ["Excel"],
	"Vue.js": ["Vue", "Vue.js", "VueJS"],
}

const SKILL_CATEGORIES = new Set(["hardSkills", "tools"])

interface SkillPattern {
	name: string
	/** Lowercase spellings, checked first because it is much quicker. */
	spellings: readonly string[]
	pattern: RegExp
}

const SKILL_PATTERNS: SkillPattern[] = SKILL_ENTRIES
	.filter(({ canonical, category }) =>
		SKILL_CATEGORIES.has(category) && !BROAD_SKILLS.has(canonical)
	)
	.flatMap(({ canonical, aliases }) => {
		const capitalised = CAPITALISED_SPELLINGS[canonical]
		const spellings = capitalised ??
			aliases.filter((alias) => !EVERYDAY_WORDS.has(alias.toLowerCase()))
		if (spellings.length === 0) return []
		return [{
			name: canonical,
			spellings: spellings.map((spelling) => spelling.toLowerCase()),
			pattern: wholeWords(spellings.join("|"), capitalised ? "u" : "iu"),
		}]
	})

/** Every skill a posting names, each one once. */
export function findSkills(text: string): string[] {
	const lowerText = text.toLowerCase()
	const names = SKILL_PATTERNS
		.filter(({ spellings, pattern }) =>
			spellings.some((spelling) => lowerText.includes(spelling)) &&
			pattern.test(text)
		)
		.map(({ name }) => name)
	return [...new Set(names)]
}

const SKILL_BY_SPELLING = new Map(
	SKILL_ENTRIES.flatMap(({ canonical, aliases }) =>
		[canonical, ...aliases].map((spelling) => [foldText(spelling), canonical])
	),
)

/** "ReactJS" → "React". Unknown skills keep the user's own spelling. */
export function canonicalSkill(skill: string): string {
	return SKILL_BY_SPELLING.get(foldText(skill)) ?? skill.trim()
}
