import { useLayoutEffect, useRef } from "react"

/**
 * Saves `window` scrollY under `storageKey` and restores it on mount.
 * Survives remounts (e.g. auth refresh) while the tab stays open.
 * Pass `isReady` so restore re-runs after list content mounts.
 */
export function usePersistedWindowScroll(
	storageKey: string,
	isReady = true,
) {
	const hasRestoredRef = useRef(false)

	useLayoutEffect(() => {
		function handleScroll() {
			sessionStorage.setItem(storageKey, String(window.scrollY))
		}

		window.addEventListener("scroll", handleScroll, { passive: true })
		return () => {
			window.removeEventListener("scroll", handleScroll)
		}
	}, [storageKey])

	useLayoutEffect(() => {
		if (!isReady || hasRestoredRef.current) return

		const raw = sessionStorage.getItem(storageKey)
		if (raw == null) {
			hasRestoredRef.current = true
			return
		}

		const y = Number(raw)
		if (!Number.isFinite(y) || y <= 0) {
			hasRestoredRef.current = true
			return
		}

		window.scrollTo(0, y)
		hasRestoredRef.current = true
	}, [storageKey, isReady])
}
