export function parseTagList(
	raw: string | string[] | null | undefined,
): string[] {
	if (Array.isArray(raw)) {
		return raw.map((value) => value.trim()).filter(Boolean)
	}

	return (raw ?? "")
		.split(",")
		.map((value) => value.trim())
		.filter(Boolean)
}

