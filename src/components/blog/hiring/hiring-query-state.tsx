import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { AlertCircle, Loader2 } from "lucide-react"

const LOADING_LABEL = "Loading the latest postings…"
const ERROR_LABEL =
	"We couldn't load live job data right now. Please try again in a few minutes."

interface HiringQueryStateProps<T> {
	query: UseQueryResult<T>
	isEmpty?: (data: T) => boolean
	empty?: ReactNode
	children: (data: T) => ReactNode
}

export function HiringQueryState<T>({
	query,
	isEmpty,
	empty,
	children,
}: HiringQueryStateProps<T>) {
	if (query.isPending) {
		return (
			<p
				className="flex items-center gap-2 rounded-xl border border-landing-border bg-landing-paper px-4 py-6 text-sm text-landing-muted"
				aria-busy="true"
			>
				<Loader2 className="size-4 animate-spin" aria-hidden />
				{LOADING_LABEL}
			</p>
		)
	}

	if (query.isError) {
		return (
			<p
				role="alert"
				className="flex items-center gap-2 rounded-xl border border-landing-border bg-landing-paper px-4 py-6 text-sm text-landing-muted"
			>
				<AlertCircle className="size-4 shrink-0" aria-hidden />
				{ERROR_LABEL}
			</p>
		)
	}

	if (isEmpty?.(query.data)) {
		return (
			<p className="rounded-xl border border-dashed border-landing-border bg-landing-paper px-4 py-6 text-sm text-landing-muted">
				{empty}
			</p>
		)
	}

	return <>{children(query.data)}</>
}
