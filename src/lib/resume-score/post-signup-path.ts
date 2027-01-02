import { ROUTES } from "@/lib/constants"
import { loadTabReport } from "@/lib/resume-score/visitor-storage"

/** Visitors who just scored a resume return to their unlocked report. */
export function getPostSignupPath(): string {
	return loadTabReport() ? ROUTES.score : ROUTES.profile
}

export function isPostSignupPath(path: string | null): boolean {
	return (
		path === ROUTES.resumeScore ||
		path === ROUTES.score ||
		path === ROUTES.profile
	)
}
