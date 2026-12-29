import { useId, useState } from "react"
import { ResumeDropzone } from "@/components/resume-score/resume-dropzone"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MAX_RESUME_CHARS } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import { validateResumeFile } from "@/lib/resume-score/resume-file"
import type { ResumeScoreInput } from "@/types/resume-score"

type ResumeValue = Pick<ResumeScoreInput, "resumeFile" | "resumeText">

interface ResumeFieldProps {
	value: ResumeValue
	error?: string
	onChange: (value: ResumeValue) => void
}

const { form: FORM_COPY } = RESUME_SCORE_COPY
const EMPTY_RESUME: ResumeValue = { resumeFile: null, resumeText: "" }

export function ResumeField({ value, error, onChange }: ResumeFieldProps) {
	const inputId = useId()
	const errorId = useId()
	const [isPasting, setIsPasting] = useState(Boolean(value.resumeText))
	const [fileError, setFileError] = useState<string | null>(null)
	const visibleError = fileError ?? error

	function handleSelect(file: File) {
		const invalidReason = validateResumeFile(file)
		setFileError(invalidReason)
		if (!invalidReason) onChange({ resumeFile: file, resumeText: "" })
	}

	function handleModeToggle() {
		setIsPasting((current) => !current)
		setFileError(null)
		onChange(EMPTY_RESUME)
	}

	return (
		<div>
			<div className="mb-2 flex min-h-7 items-center justify-between gap-3">
				<Label htmlFor={inputId} className="text-base font-semibold">
					{FORM_COPY.resumeLabel}
				</Label>
				<button
					type="button"
					onClick={handleModeToggle}
					className="rounded-sm text-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
				>
					{isPasting ? FORM_COPY.uploadInstead : FORM_COPY.pasteInstead}
				</button>
			</div>

			{isPasting ? (
				<Textarea
					id={inputId}
					className="min-h-56 text-base sm:text-sm"
					placeholder={FORM_COPY.pastePlaceholder}
					maxLength={MAX_RESUME_CHARS}
					value={value.resumeText}
					error={visibleError}
					onChange={(event) =>
						onChange({ resumeFile: null, resumeText: event.target.value })
					}
				/>
			) : (
				<>
					<ResumeDropzone
						inputId={inputId}
						errorId={errorId}
						file={value.resumeFile}
						hasError={Boolean(visibleError)}
						onSelect={handleSelect}
						onRemove={() => onChange(EMPTY_RESUME)}
					/>
					{visibleError ? (
						<p id={errorId} role="alert" className="mt-2 text-sm text-rose-700">
							{visibleError}
						</p>
					) : (
						<p className="mt-2 text-sm text-ink-muted">
							{FORM_COPY.resumeHint}
						</p>
					)}
				</>
			)}
		</div>
	)
}
