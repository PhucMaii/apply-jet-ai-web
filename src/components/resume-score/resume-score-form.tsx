import { useId, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Loader2 } from "lucide-react"
import { ResumeField } from "@/components/resume-score/resume-field"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { ResumeScoreErrors } from "@/hooks/use-resume-score"
import { ROUTES } from "@/lib/constants"
import { MAX_JOB_CHARS } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import type { ResumeScoreInput } from "@/types/resume-score"

interface ResumeScoreFormProps {
	value: ResumeScoreInput
	errors: ResumeScoreErrors
	isScoring: boolean
	onChange: (value: ResumeScoreInput) => void
	onSubmit: () => void
}

const { form: FORM_COPY } = RESUME_SCORE_COPY

export function ResumeScoreForm({
	value,
	errors,
	isScoring,
	onChange,
	onSubmit,
}: ResumeScoreFormProps) {
	const jobInputId = useId()

	function handleSubmit(event: FormEvent) {
		event.preventDefault()
		onSubmit()
	}

	return (
		<form
			noValidate
			onSubmit={handleSubmit}
			aria-busy={isScoring}
			className="rounded-xl border border-hairline bg-surface p-5 shadow-pop sm:p-8"
		>
			<div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
				<ResumeField
					value={value}
					error={errors.resume}
					onChange={(resume) => onChange({ ...value, ...resume })}
				/>
				<div>
					<div className="mb-2 flex min-h-7 items-center">
						<Label htmlFor={jobInputId} className="text-base font-semibold">
							{FORM_COPY.jobLabel}
						</Label>
					</div>
					<Textarea
						id={jobInputId}
						className="min-h-56 text-base sm:text-sm"
						placeholder={FORM_COPY.jobPlaceholder}
						maxLength={MAX_JOB_CHARS}
						value={value.jobDescription}
						error={errors.jobDescription}
						onChange={(event) =>
							onChange({ ...value, jobDescription: event.target.value })
						}
					/>
					{errors.jobDescription ? null : (
						<p className="mt-2 text-sm text-ink-muted">{FORM_COPY.jobHint}</p>
					)}
				</div>
			</div>

			<div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
				<Button
					type="submit"
					size="lg"
					className="w-full shrink-0 sm:w-auto"
					disabled={isScoring}
				>
					{isScoring ? FORM_COPY.submitting : FORM_COPY.submit}
					{isScoring ? (
						<Loader2 className="animate-spin" aria-hidden />
					) : (
						<ArrowRight aria-hidden />
					)}
				</Button>
				<p className="text-sm leading-relaxed text-ink-muted">
					{FORM_COPY.privacyBefore}
					<Link
						to={ROUTES.privacy}
						className="font-medium text-ink underline underline-offset-4"
					>
						{FORM_COPY.privacyLink}
					</Link>
					.
				</p>
			</div>
		</form>
	)
}
