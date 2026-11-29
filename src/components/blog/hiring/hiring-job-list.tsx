import { Link } from "react-router-dom"
import { Building2, Clock, MapPin } from "lucide-react"
import type { HiringJob } from "@/lib/blog-hiring/types"
import { jobDetailPath } from "@/lib/constants"
import { formatJobPostedAt } from "@/lib/jobs-display"

const LOCATION_FALLBACK = "Location not listed"

interface HiringJobListProps {
	jobs: readonly HiringJob[]
}

export function HiringJobList({ jobs }: HiringJobListProps) {
	return (
		<ol className="divide-y divide-landing-border overflow-hidden rounded-xl border border-landing-border bg-landing-paper">
			{jobs.map((job, index) => {
				return (
					<li key={job.id} className="flex gap-4 px-4 py-4 sm:px-5">
						<span
							className="mt-0.5 font-display text-lg font-semibold text-landing-primary/70 tabular-nums"
							aria-hidden
						>
							{index + 1}
						</span>
						<div className="min-w-0 flex-1">
							<h3 className="text-base font-semibold text-landing-ink">
								<Link
									to={jobDetailPath(job.id)}
									className="underline-offset-4 transition-colors hover:text-landing-primary hover:underline"
								>
									{job.title}
								</Link>
							</h3>
							<p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-landing-muted">
								<span className="inline-flex items-center gap-1.5">
									<Building2 className="size-3.5 shrink-0" aria-hidden />
									{job.companyName}
								</span>
								<span className="inline-flex items-center gap-1.5">
									<MapPin className="size-3.5 shrink-0" aria-hidden />
									{job.location?.trim() || LOCATION_FALLBACK}
								</span>
								<span className="inline-flex items-center gap-1.5">
									<Clock className="size-3.5 shrink-0" aria-hidden />
									Posted {formatJobPostedAt(job.listedAt)}
								</span>
							</p>
						</div>
					</li>
				)
			})}
		</ol>
	)
}
