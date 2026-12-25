import { useState } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import { PROFILE_SURFACE } from "@/lib/profile-surface"

interface ApplicationQaFeedbackProps {
	isAnswering: boolean
	onKeep: () => void
	onRegenerate: (feedback: string) => void
}

export function ApplicationQaFeedback({
	isAnswering,
	onKeep,
	onRegenerate,
}: ApplicationQaFeedbackProps) {
	const [feedback, setFeedback] = useState("")
	const feedbackId = "application-qa-feedback"

	function handleRegenerate() {
		onRegenerate(feedback.trim())
	}

	return (
		<div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3 sm:p-4">
			<p className="text-sm font-semibold text-neutral-900">
				{APPLICATION_QA_COPY.feedbackTitle}
			</p>
			<p className="mt-1 text-xs leading-relaxed text-neutral-600">
				{APPLICATION_QA_COPY.feedbackHint}
			</p>
			<div className="mt-3 space-y-2">
				<Label htmlFor={feedbackId} className={PROFILE_SURFACE.fieldLabel}>
					{APPLICATION_QA_COPY.feedbackLabel}
				</Label>
				<Textarea
					id={feedbackId}
					value={feedback}
					onChange={(event) => setFeedback(event.target.value)}
					placeholder={APPLICATION_QA_COPY.feedbackPlaceholder}
					className={PROFILE_SURFACE.fieldTextarea}
					disabled={isAnswering}
				/>
			</div>
			<div className="mt-3 flex flex-col gap-2 sm:flex-row">
				<Button
					type="button"
					size="sm"
					disabled={isAnswering}
					onClick={onKeep}
				>
					{APPLICATION_QA_COPY.keep}
				</Button>
				<Button
					type="button"
					size="sm"
					variant="outline"
					disabled={isAnswering}
					onClick={handleRegenerate}
				>
					{isAnswering ? (
						<Loader2 className="size-4 animate-spin" aria-hidden />
					) : (
						<RefreshCw className="size-4" aria-hidden />
					)}
					{feedback.trim()
						? APPLICATION_QA_COPY.regenerateWithNote
						: APPLICATION_QA_COPY.regenerate}
				</Button>
			</div>
		</div>
	)
}
