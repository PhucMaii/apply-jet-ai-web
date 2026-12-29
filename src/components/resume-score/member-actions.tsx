import { Link } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTailorSavedJob } from "@/hooks/use-tailor-saved-job"
import { applicationDetailPath } from "@/lib/constants"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"

interface MemberActionsProps {
	applicationId: string
}

const { member: MEMBER_COPY } = RESUME_SCORE_COPY

export function MemberActions({ applicationId }: MemberActionsProps) {
	const { mutate: tailorJob, isPending } = useTailorSavedJob(applicationId)

	return (
		<div className="rounded-xl bg-brand-soft p-6">
			<h3 className="font-display text-xl font-semibold text-ink">
				{MEMBER_COPY.title}
			</h3>
			<p className="mt-1 text-sm text-ink-muted">{MEMBER_COPY.description}</p>
			<div className="mt-5 flex flex-col gap-3 sm:flex-row">
				<Button
					type="button"
					disabled={isPending}
					aria-busy={isPending}
					onClick={() => tailorJob()}
				>
					{isPending ? <Loader2 className="animate-spin" aria-hidden /> : null}
					{isPending ? MEMBER_COPY.tailoring : MEMBER_COPY.tailor}
				</Button>
				<Button variant="secondary" asChild>
					<Link to={applicationDetailPath(applicationId)}>
						{MEMBER_COPY.application}
					</Link>
				</Button>
			</div>
		</div>
	)
}
