import { useEffect, useState } from "react"

/**
 * Returns `value` once it has stopped changing for `delayMs`.
 * Pass 0 to apply a change at once, e.g. for buttons and saved defaults.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
	const [settledValue, setSettledValue] = useState(value)

	useEffect(() => {
		const timer = setTimeout(() => setSettledValue(value), delayMs)
		return () => clearTimeout(timer)
	}, [value, delayMs])

	return delayMs === 0 ? value : settledValue
}
