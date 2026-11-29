import { Link } from "react-router-dom"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { decodePosting } from "@/lib/blog-hiring/decode-posting"
import type { HiringJob } from "@/lib/blog-hiring/types"
import { blogPostPath, jobDetailPath } from "@/lib/constants"
import { formatJobPostedAt } from "@/lib/jobs-display"

const TAILORING_GUIDE_SLUG = "how-to-tailor-your-resume-to-a-job-description"

interface DecodedPostingDetailsProps {
	job: HiringJob
}

export function DecodedPostingDetails({ job }: DecodedPostingDetailsProps) {
	const decoded = decodePosting(job.descriptionHtml ?? "")

	return (
		<>
			<HiringSection title="The posting">
				<div className="rounded-xl border border-landing-border bg-landing-paper p-5">
					<h3 className="font-display text-xl font-semibold text-landing-ink">
						<Link
							to={jobDetailPath(job.id)}
							className="underline-offset-4 hover:text-landing-primary hover:underline"
						>
							{job.title}
						</Link>
					</h3>
					<p className="mt-1 text-sm text-landing-muted">
						{job.companyName}
						{job.location ? ` · ${job.location}` : ""} · Posted{" "}
						{formatJobPostedAt(job.listedAt)}
					</p>
				</div>
			</HiringSection>

			<HiringSection
				title="What they actually want"
				description="The requirement lines that carry the most weight, straight from the posting."
			>
				{decoded.requirements.length > 0 ? (
					<ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-landing-ink/90">
						{decoded.requirements.map((requirement) => (
							<li key={requirement}>{requirement}</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-landing-muted">
						This posting doesn't list requirements as bullet points—read the
						full description for the must-haves.
					</p>
				)}
			</HiringSection>

			<HiringSection
				title="Keywords to mirror on your resume"
				description="An ATS and a recruiter both scan for these. Use the posting's exact wording wherever it's true for you."
			>
				{decoded.keywords.length > 0 ? (
					<ul className="flex flex-wrap gap-2" aria-label="Keywords">
						{decoded.keywords.map((keyword) => (
							<li
								key={keyword}
								className="rounded-full border border-landing-primary/30 bg-landing-primary/10 px-3 py-1 text-sm font-medium text-landing-primary"
							>
								{keyword}
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-landing-muted">
						No clear technical keywords here—focus on the soft skills and
						outcomes the posting describes.
					</p>
				)}
			</HiringSection>

			<HiringSection
				title="A tailored bullet to adapt"
				description="Fill the brackets with your real project, numbers and audience."
			>
				<blockquote className="rounded-xl border-l-4 border-landing-primary/50 bg-landing-primary/[0.06] px-5 py-4 text-base leading-relaxed text-landing-ink">
					{decoded.tailoredBullet}
				</blockquote>
				<p className="mt-3 text-sm text-landing-muted">
					Want the full method? Read{" "}
					<Link
						to={blogPostPath(TAILORING_GUIDE_SLUG)}
						className="font-semibold text-landing-primary underline-offset-4 hover:underline"
					>
						how to tailor your resume to a job description
					</Link>
					.
				</p>
			</HiringSection>
		</>
	)
}
