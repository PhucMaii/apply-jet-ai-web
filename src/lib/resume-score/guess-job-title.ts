const MAX_TITLE_CHARS = 80
const TITLE_LABEL = /^(job title|position|role|title)\s*[:-]\s*/i
const SECTION_HEADING =
	/^(about|overview|job description|description|summary|company|who we are|the role|responsibilities|requirements|location)\b/i

function looksLikeTitle(line: string): boolean {
	return (
		line.length <= MAX_TITLE_CHARS &&
		!/[.!?:]$/.test(line) &&
		!SECTION_HEADING.test(line)
	)
}

/** Postings usually open with the title; returns null when this one doesn't. */
export function guessJobTitle(jobDescription: string): string | null {
	const lines = jobDescription
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean)

	const labelledLine = lines.find((line) => TITLE_LABEL.test(line))
	const candidate = (labelledLine ?? lines[0] ?? "").replace(TITLE_LABEL, "")
	return candidate && looksLikeTitle(candidate) ? candidate : null
}
