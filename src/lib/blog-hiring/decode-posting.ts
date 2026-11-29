import { extractSkillsFromJobDescription } from "@/lib/application-generation"

interface DescriptionLine {
	text: string
	kind: "heading" | "listItem" | "paragraph"
}

export interface DecodedPosting {
	requirements: string[]
	keywords: string[]
	tailoredBullet: string
}

const MAX_REQUIREMENTS = 5
const MAX_KEYWORDS = 8
const MAX_HEADING_LENGTH = 70
const BLOCK_SELECTOR = "h1, h2, h3, h4, h5, h6, li, p"
const HEADING_TAGS = new Set(["H1", "H2", "H3", "H4", "H5", "H6"])

const REQUIREMENT_HEADING =
	/requirement|qualification|you have|you['’]ll bring|you bring|looking for|about you|must have|skills|what you need|who you are/i
const REQUIREMENT_HINT =
	/experience|knowledge|ability|degree|proficien|familiar|skill|understanding|background/i

function getLineKind(element: Element, text: string): DescriptionLine["kind"] {
	if (HEADING_TAGS.has(element.tagName)) return "heading"
	if (element.tagName === "LI") return "listItem"
	const isShortLabel = text.length <= MAX_HEADING_LENGTH && text.endsWith(":")
	const isBoldOnly =
		element.children.length === 1 &&
		["STRONG", "B"].includes(element.children[0].tagName) &&
		element.children[0].textContent?.trim() === text
	return isShortLabel || isBoldOnly ? "heading" : "paragraph"
}

function getDescriptionLines(html: string): DescriptionLine[] {
	const doc = new DOMParser().parseFromString(html, "text/html")
	return [...doc.body.querySelectorAll(BLOCK_SELECTOR)]
		.filter((element) => !element.querySelector(BLOCK_SELECTOR))
		.map((element) => {
			const text = element.textContent?.replace(/\s+/g, " ").trim() ?? ""
			return { text, kind: getLineKind(element, text) }
		})
		.filter((line) => line.text.length > 0)
}

function getListItemsAfterHeading(
	lines: DescriptionLine[],
	headingIndex: number,
): string[] {
	const nextHeadingOffset = lines
		.slice(headingIndex + 1)
		.findIndex((line) => line.kind === "heading")
	const sectionEnd =
		nextHeadingOffset === -1 ? lines.length : headingIndex + 1 + nextHeadingOffset
	return lines
		.slice(headingIndex + 1, sectionEnd)
		.filter((line) => line.kind === "listItem")
		.map((line) => line.text)
}

function getRequirements(lines: DescriptionLine[]): string[] {
	const headingIndex = lines.findIndex(
		(line) => line.kind === "heading" && REQUIREMENT_HEADING.test(line.text),
	)
	const fromSection =
		headingIndex === -1 ? [] : getListItemsAfterHeading(lines, headingIndex)
	const requirements =
		fromSection.length > 0
			? fromSection
			: lines
					.filter(
						(line) =>
							line.kind === "listItem" && REQUIREMENT_HINT.test(line.text),
					)
					.map((line) => line.text)
	return requirements.slice(0, MAX_REQUIREMENTS)
}

function getKeywords(lines: DescriptionLine[]): string[] {
	const text = lines.map((line) => line.text).join("\n")
	const skills = extractSkillsFromJobDescription(text)
	const technical = [...skills.hardSkills, ...skills.tools]
	const ranked = technical.length > 0 ? technical : skills.softSkills
	return ranked.slice(0, MAX_KEYWORDS)
}

function getTailoredBullet(keywords: string[]): string {
	const [first, second] = keywords
	if (first && second) {
		return `Used ${first} and ${second} to [build or analyze something specific], [cutting / growing a measurable result] by [X%] for [team, class or client].`
	}
	if (first) {
		return `Applied ${first} to [a concrete project or task], delivering [a measurable result] for [team, class or client] within [timeframe].`
	}
	return "[Action verb] [what you built or improved] for [who it helped], resulting in [a measurable outcome] within [timeframe]."
}

export function decodePosting(descriptionHtml: string): DecodedPosting {
	const lines = getDescriptionLines(descriptionHtml)
	const keywords = getKeywords(lines)
	return {
		requirements: getRequirements(lines),
		keywords,
		tailoredBullet: getTailoredBullet(keywords),
	}
}
