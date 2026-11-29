const PERCENT = 100

/** First alias of a tracked keyword, e.g. "React|React.js" -> "React". */
export function getKeywordLabel(keyword: string): string {
	return keyword.split("|")[0]
}

export function getShare(count: number, total: number): number {
	if (total <= 0) return 0
	return count / total
}

export function formatShare(share: number): string {
	return `${Math.round(share * PERCENT)}%`
}

/** Change in share between two periods, in percentage points. */
export function formatShareChange(current: number, previous: number): string {
	const points = Math.round((current - previous) * PERCENT)
	if (points === 0) return "no change"
	const sign = points > 0 ? "+" : "−"
	return `${sign}${Math.abs(points)} pts`
}

export function formatCount(value: number): string {
	return value.toLocaleString()
}

export function fillCityTemplate(template: string, cityName: string): string {
	return template.replaceAll("{city}", cityName)
}
