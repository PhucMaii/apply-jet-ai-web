/**
 * Cleans raw job board data. Shared by the blog pages and the newsletter.
 */

/** Known Canadian cities, in the spelling we show. */
const CITY_NAMES = [
	"Quebec City",
	"Toronto",
	"Montreal",
	"Vancouver",
	"North Vancouver",
	"West Vancouver",
	"Ottawa",
	"Calgary",
	"Edmonton",
	"Winnipeg",
	"Mississauga",
	"Brampton",
	"Markham",
	"Vaughan",
	"Oakville",
	"Burlington",
	"Richmond Hill",
	"Kitchener",
	"Guelph",
	"Halifax",
	"Saskatoon",
	"Regina",
	"Laval",
	"Longueuil",
	"Gatineau",
	"Sherbrooke",
	"Burnaby",
	"Surrey",
	"Port Coquitlam",
	"Coquitlam",
	"Kelowna",
	"Kamloops",
	"Nanaimo",
	"Whistler",
	"Lethbridge",
	"Red Deer",
	"Moncton",
	"Fredericton",
	"Charlottetown",
	"St. John's",
] as const

const CITY_ALIASES: Record<string, string> = {
	"ville de quebec": "Quebec City",
	"quebec, qc": "Quebec City",
	"quebec, quebec": "Quebec City",
}

/** Countries, provinces and work styles that are never a city. */
const NOT_A_CITY = new Set([
	"ab", "alberta", "american", "americas", "bc", "british columbia", "ca", "can",
	"canada", "eastern canada", "hybrid", "manitoba", "mb", "nb",
	"new brunswick", "newfoundland", "newfoundland and labrador", "nl",
	"north america", "northwest territories", "nova scotia", "ns", "nunavut",
	"on", "on-site", "onsite", "ontario", "pe", "pei", "prince edward island",
	"qc", "quebec", "remote", "saskatchewan", "sk", "studios", "united states",
	"us", "usa", "virtual", "western canada", "worldwide", "yukon",
])

/** Names that cannot be worked out from what the job board gives us. */
const COMPANY_OVERRIDES: Record<string, string> = {
	"1password": "1Password",
	absorblms: "Absorb LMS",
	aristanetworks: "Arista Networks",
	groundnews: "Ground News",
	highlightta: "Highlight TA",
	lawdepot: "LawDepot",
	lightspeedhq: "Lightspeed",
	maintainx: "MaintainX",
	neofinancial: "Neo Financial",
	rexel: "Rexel",
	uipath: "UiPath",
}
const MIN_RUN_TOGETHER_WORDS = 3

const SENIOR_TITLE =
	/(^|[^\p{L}\p{N}])(senior|sr|lead|principal|staff|manager|director|head|vp|vice president|president|chief|architect|intermediate|supervisor|II|III|IV|sénior|principale|directeur|directrice|gestionnaire|chef|superviseur|superviseure)(?![\p{L}\p{N}])/iu

/** "Associate" is left out on purpose: "Associate Counsel" is not junior. */
const JUNIOR_TITLE =
	/(^|[^\p{L}\p{N}])(intern|internship|junior|jr|entry[- ]level|new[- ]grads?|graduate|early[- ]career|apprentice|trainee|co-?op)(?![\p{L}\p{N}])/iu

/** Lowercase, without accents: "Montréal" → "montreal". */
export function foldText(text: string): string {
	return text
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/\s+/g, " ")
		.trim()
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Matches any `|`-separated phrase as whole words, ignoring case. */
export function wholeWords(phrases: string, flags = "iu"): RegExp {
	const options = phrases
		.split("|")
		.map((phrase) => escapeRegExp(phrase.trim()))
		.filter(Boolean)
		.join("|")
	return new RegExp(`(?<![\\p{L}\\p{N}])(?:${options})(?![\\p{L}\\p{N}])`, flags)
}

const KNOWN_CITIES = CITY_NAMES.map((name) => ({
	name,
	pattern: wholeWords(foldText(name)),
}))

/**
 * One display name per city, or null when the location only names a country,
 * a province or remote work. "Montréal, QC" → "Montreal", "Canada" → null.
 */
export function cleanCity(location: string | null | undefined): string | null {
	const text = (location ?? "").replace(/\s+/g, " ").trim()
	if (!text) return null
	const folded = foldText(text)

	const alias = Object.keys(CITY_ALIASES).find((key) => folded.includes(key))
	if (alias) return CITY_ALIASES[alias]

	const known = KNOWN_CITIES.map(({ name, pattern }) => ({
		name,
		index: folded.search(pattern),
	}))
		.filter(({ index }) => index >= 0)
		// "North Vancouver" starts before the "Vancouver" inside it.
		.sort((a, b) => a.index - b.index || b.name.length - a.name.length)[0]
	if (known) return known.name

	const part = text
		.split(/[,;/|()]|\s[-–]\s/)
		.map((value) => value.trim())
		.find((value) => {
			const key = foldText(value)
			return (
				key !== "" &&
				!NOT_A_CITY.has(key) &&
				!/\d/.test(key) &&
				!/\b(remote|hybrid|canada|usa)\b/.test(key)
			)
		})
	if (!part) return null
	const name = part.replace(/\s+(office|headquarters|hq)$/i, "")
	return name === name.toLowerCase()
		? name.replace(/(^|[\s-])\p{L}/gu, (letter) => letter.toUpperCase())
		: name
}

/** More than one place, or a place outside Canada, in the same posting. */
const MIXED_LOCATION =
	/[;|/]|\b(or|and)\b|\b(united states|usa?|mexico|india|united kingdom|uk)\b/i

/**
 * The Canadian city of a posting that is open in Canada. "San Francisco or
 * Canada" → null, because naming San Francisco would mislead the reader.
 */
export function cleanCanadianCity(
	location: string | null | undefined,
): string | null {
	const city = cleanCity(location)
	const isKnown = CITY_NAMES.some((name) => name === city)
	return isKnown || !MIXED_LOCATION.test(location ?? "") ? city : null
}

/** Adds up counts for spellings of the same city and drops non-cities. */
export function mergeCityCounts(
	rows: readonly { location: string | null; count: number }[],
): { name: string; count: number }[] {
	const totals = new Map<string, number>()
	for (const { location, count } of rows) {
		const name = cleanCity(location)
		if (name) totals.set(name, (totals.get(name) ?? 0) + count)
	}
	return [...totals]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Splits "UniversityHealthNetwork", but leaves names like "GitLab" alone. */
function splitRunTogether(name: string): string {
	if (/\s/.test(name)) return name
	const words = name.match(/\p{Lu}\p{Ll}+/gu) ?? []
	return words.length >= MIN_RUN_TOGETHER_WORDS && words.join("") === name
		? words.join(" ")
		: name
}

/** The company's own name when we have it, or a readable form of its slug. */
export function cleanCompanyName(
	name: string | null | undefined,
	slug: string | null | undefined,
): string | null {
	const givenName = name?.replace(/\s+/g, " ").trim()
	// Job boards add a number to a slug that is already taken: "REXEL1".
	const slugText = slug?.trim().replace(/(?<=\p{L}{3})\d{1,2}$/u, "")
	const isPlainSlug = slugText === slugText?.toLowerCase()
	const slugName = isPlainSlug
		? slugText
			?.split(/[-_\s]+/)
			.filter(Boolean)
			.map((word) => word[0].toUpperCase() + word.slice(1))
			.join(" ")
		: slugText
	const text = givenName === slug?.trim() ? slugName : givenName || slugName
	if (!text) return null
	return COMPANY_OVERRIDES[text.toLowerCase()] ?? splitRunTogether(text)
}

/** Same company, however its slug is written: "AECOM2" and "aecom2" match. */
export function companyKey(name: string): string {
	return foldText(name).replace(/[^\p{L}\p{N}]/gu, "")
}

export function isSeniorTitle(title: string): boolean {
	return SENIOR_TITLE.test(title)
}

export function isJuniorTitle(title: string): boolean {
	return JUNIOR_TITLE.test(title) && !isSeniorTitle(title)
}

const HTML_ENTITIES: Record<string, string> = {
	"&amp;": "&",
	"&lt;": "<",
	"&gt;": ">",
	"&quot;": "\"",
	"&#39;": "'",
	"&rsquo;": "’",
	"&nbsp;": " ",
	"&ndash;": "–",
	"&mdash;": "—",
}

function decodeEntities(text: string): string {
	return text
		.replace(/&[a-z]+;|&#39;/gi, (entity) =>
			HTML_ENTITIES[entity.toLowerCase()] ?? " ")
		.replace(/&#(x[\da-f]+|\d+);/gi, " ")
}

/** Plain text from a job description. Some boards escape their HTML twice. */
export function htmlToText(html: string | null | undefined): string {
	return decodeEntities(decodeEntities(html ?? "").replace(/<[^>]*>/g, " "))
		.replace(/<[^>]*>/g, " ")
		.replace(/\s+/g, " ")
		.trim()
}

const NUMBER_WORDS = [
	"zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
	"nine", "ten",
]
const NUMBER = `\\d{1,2}|${NUMBER_WORDS.join("|")}`
const YEARS = new RegExp(
	`\\b(${NUMBER})\\s*(?:\\(\\d+\\)\\s*)?(?:\\+|plus|or more)?\\s*(?:(?:-|–|—|to)\\s*(?:${NUMBER})\\s*\\+?\\s*)?(?:or more\\s*)?(?:years?|yrs)\\b(?=([^.]{0,90}))`,
	"gi",
)
const ABOUT_EXPERIENCE =
	/experience|building|as an? |working|professional|in a /i
/** "For over 30 years, we…" is about the company. */
const ABOUT_THE_COMPANY =
	/\b(for|over|almost|past|last|nearly)\s+(the\s+)?((past|last|almost|over)\s+)?$/i
const LOOK_BEHIND_CHARS = 20

/** The most experience a posting asks for, or null when it gives no number. */
export function minYearsRequired(text: string): number | null {
	const years = [...text.matchAll(YEARS)]
		.filter((match) => {
			const before = text.slice(
				Math.max(0, match.index - LOOK_BEHIND_CHARS),
				match.index,
			)
			return ABOUT_EXPERIENCE.test(match[2]) && !ABOUT_THE_COMPANY.test(before)
		})
		.map((match) => {
			const word = NUMBER_WORDS.indexOf(match[1].toLowerCase())
			return word >= 0 ? word : Number(match[1])
		})
	return years.length > 0 ? Math.max(...years) : null
}

/** Experience asked for in words instead of years. */
export function asksForDeepExperience(text: string): boolean {
	return /\b(deep|extensive|proven track record|seasoned)\s+(experience|expertise)/i
		.test(text)
}

const FRENCH_WORDS =
	/(?<!\p{L})(nous|vous|votre|notre|avec|pour|dans|les|des|une|sont)(?!\p{L})/giu
const FRENCH_SAMPLE_CHARS = 3_000
const MIN_FRENCH_WORDS = 25

export function isFrenchText(text: string): boolean {
	const sample = text.slice(0, FRENCH_SAMPLE_CHARS)
	return (sample.match(FRENCH_WORDS) ?? []).length >= MIN_FRENCH_WORDS
}

const OTHER_LANGUAGES =
	"french|fran[cç]ais|spanish|mandarin|cantonese|german|portuguese|japanese|korean|punjabi|italian|dutch|arabic"
const LANGUAGE_IN_TITLE = new RegExp(`bilingual|${OTHER_LANGUAGES}`, "i")
const LANGUAGE_REQUIRED = new RegExp(
	`\\b(?:fluen\\w+|bilingual\\w*|proficien\\w+|native)\\b[^.;]{0,60}\\b(?:${OTHER_LANGUAGES})\\b(?![^.;]{0,60}\\b(?:asset|plus|bonus|preferred|nice to have)\\b)`,
	"i",
)

export function needsOtherLanguage(title: string, text: string): boolean {
	return LANGUAGE_IN_TITLE.test(title) || LANGUAGE_REQUIRED.test(text)
}

/** Postings that collect resumes instead of filling one real opening. */
export function isPlaceholderTitle(title: string): boolean {
	return /template|talent (pool|community)|pipeline|expression of interest|general application/i
		.test(title)
}
