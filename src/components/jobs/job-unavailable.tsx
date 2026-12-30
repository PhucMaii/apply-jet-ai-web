import { BriefcaseBusiness, CloudOff } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { ROUTES } from "@/lib/constants"
import { JOBS_COPY } from "@/lib/jobs-copy"
import type { JobFeedItem } from "@/types/database"

interface JobUnavailableProps {
	/** The closed job, or null when it was removed or never existed. */
	job: JobFeedItem | null
	/** The job could not be loaded, so it may still be open. */
	hasError: boolean
	onRetry: () => void
	onShowSimilar: (jobTitle: string) => void
}

/** Shown when a job link opens a closed, removed or unreachable job. */
export function JobUnavailable({
	job,
	hasError,
	onRetry,
	onShowSimilar,
}: JobUnavailableProps) {
	if (hasError) {
		return (
			<EmptyState
				variant="plain"
				className="my-auto"
				icon={CloudOff}
				title={JOBS_COPY.jobLoadErrorTitle}
				description={JOBS_COPY.jobLoadErrorBody}
				actions={
					<Button type="button" onClick={onRetry}>
						{JOBS_COPY.tryAgain}
					</Button>
				}
			/>
		)
	}

	const companyName = job?.companies?.name?.trim() || JOBS_COPY.companyFallback

	return (
		<EmptyState
			variant="plain"
			className="my-auto"
			icon={BriefcaseBusiness}
			title={JOBS_COPY.closedTitle}
			description={
				job
					? JOBS_COPY.closedBody(job.title, companyName)
					: JOBS_COPY.closedBodyUnknown
			}
			actions={
				<>
					{job ? (
						<Button type="button" onClick={() => onShowSimilar(job.title)}>
							{JOBS_COPY.similarJobs}
						</Button>
					) : null}
					<Button variant={job ? "outline" : undefined} asChild>
						<Link to={ROUTES.jobs}>{JOBS_COPY.browseJobs}</Link>
					</Button>
				</>
			}
		/>
	)
}
