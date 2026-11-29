/** `start` is the segment's character offset — a stable React key. */
export type InlineSegment =
	| { kind: "text"; start: number; text: string }
	| { kind: "link"; start: number; text: string; href: string }

/** Markdown-style links: `[label](/internal/path)` or `[label](https://…)`. */
const INLINE_LINK_PATTERN = /\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g

export function parseInlineLinks(text: string): InlineSegment[] {
	const segments: InlineSegment[] = []
	let cursor = 0
	for (const match of text.matchAll(INLINE_LINK_PATTERN)) {
		const [whole, label, href] = match
		if (match.index > cursor) {
			segments.push({
				kind: "text",
				start: cursor,
				text: text.slice(cursor, match.index),
			})
		}
		segments.push({ kind: "link", start: match.index, text: label, href })
		cursor = match.index + whole.length
	}
	if (cursor < text.length) {
		segments.push({ kind: "text", start: cursor, text: text.slice(cursor) })
	}
	return segments
}

export function isInternalHref(href: string): boolean {
	return href.startsWith("/")
}

