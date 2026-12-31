import {
	asksForDeepExperience,
	cleanCanadianCity,
	cleanCompanyName,
	companyKey,
	htmlToText,
	isFrenchText,
	isJuniorTitle,
	isPlaceholderTitle,
	minYearsRequired,
	needsOtherLanguage,
} from "../job-data/job-text.ts"
import { findSkills } from "../job-data/job-skills.ts"
import { findTitleRoleKey } from "./interest.ts"
import type { PreparedJob } from "./types.ts"

const UNKNOWN_COMPANY = "Company not named"
const MIN_DESCRIPTION_CHARS = 200

export interface RawJob {
	id: number
	title: string
	location: string | null
	company_name: string | null
	company_slug: string | null
	description_html: string | null
	listed_at: string
}

/** Works out the facts once per posting, because reading descriptions is slow. */
export function prepareJob(raw: RawJob): Omit<PreparedJob, "isOpen"> {
	const text = htmlToText(raw.description_html)
	const title = htmlToText(raw.title)
	const company = cleanCompanyName(raw.company_name, raw.company_slug)
	return {
		id: raw.id,
		title,
		company: company ?? UNKNOWN_COMPANY,
		companyKey: companyKey(company ?? `${raw.id}`),
		roleKey: findTitleRoleKey(title),
		city: cleanCanadianCity(raw.location),
		isRemote: /\bremote\b/i.test(`${raw.location ?? ""} ${title}`),
		skills: findSkills(`${title} ${text}`),
		minYears: minYearsRequired(text),
		isJunior: isJuniorTitle(title),
		isSuitable: company !== null &&
			!isPlaceholderTitle(title) &&
			!isFrenchText(text) &&
			!needsOtherLanguage(title, text),
		asksForDeepExperience: asksForDeepExperience(text),
		hasDescription: text.length >= MIN_DESCRIPTION_CHARS,
		listedAt: raw.listed_at,
	}
}
