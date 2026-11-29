import { useEffect } from "react"
import { useLocation } from "react-router-dom"

/**
 * Routes that should never appear in search results: auth screens, the
 * signed-in app, admin tools and the paid-ad landing page (duplicates `/`).
 * Keep `/login`, `/signup` and `/lp` crawlable in robots.txt so crawlers can
 * see this noindex.
 */
const NOINDEX_PATH_PREFIXES = [
	"/login",
	"/signup",
	"/auth",
	"/applications",
	"/profile",
	"/admin",
	"/dashboard",
	"/lp",
] as const

const INDEX_CONTENT = "index, follow, max-image-preview:large"
const NOINDEX_CONTENT = "noindex, nofollow"

function isNoIndexPath(pathname: string): boolean {
	return NOINDEX_PATH_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
	)
}

/** Keeps `<meta name="robots">` in sync with the current route. */
export function useRobotsMeta() {
	const { pathname } = useLocation()

	useEffect(() => {
		let robots = document.head.querySelector<HTMLMetaElement>(
			'meta[name="robots"]',
		)
		if (!robots) {
			robots = document.createElement("meta")
			robots.name = "robots"
			document.head.appendChild(robots)
		}
		robots.content = isNoIndexPath(pathname) ? NOINDEX_CONTENT : INDEX_CONTENT
	}, [pathname])
}
