import { useState, type ChangeEvent, type DragEvent } from "react"
import { FileText, UploadCloud, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RESUME_FILE_ACCEPT } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import { cn } from "@/lib/utils"

interface ResumeDropzoneProps {
	inputId: string
	errorId: string
	file: File | null
	hasError: boolean
	onSelect: (file: File) => void
	onRemove: () => void
}

const { form: FORM_COPY } = RESUME_SCORE_COPY

export function ResumeDropzone({
	inputId,
	errorId,
	file,
	hasError,
	onSelect,
	onRemove,
}: ResumeDropzoneProps) {
	const [isDragging, setIsDragging] = useState(false)

	function handleChange(event: ChangeEvent<HTMLInputElement>) {
		const selected = event.target.files?.[0]
		if (selected) onSelect(selected)
		event.target.value = ""
	}

	function handleDragOver(event: DragEvent) {
		event.preventDefault()
		setIsDragging(true)
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault()
		setIsDragging(false)
		const dropped = event.dataTransfer.files[0]
		if (dropped) onSelect(dropped)
	}

	if (file) {
		return (
			<div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-lg border border-hairline-strong bg-surface-sunken p-6 text-center">
				<FileText className="size-8 text-brand" aria-hidden />
				<p className="max-w-full truncate text-sm font-semibold text-ink">
					{file.name}
				</p>
				<Button type="button" variant="ghost" size="sm" onClick={onRemove}>
					<X aria-hidden />
					{FORM_COPY.removeFile}
				</Button>
			</div>
		)
	}

	return (
		<label
			htmlFor={inputId}
			onDragOver={handleDragOver}
			onDragLeave={() => setIsDragging(false)}
			onDrop={handleDrop}
			className={cn(
				"flex min-h-56 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-6 text-center transition-colors",
				"border-hairline-strong bg-surface hover:border-brand hover:bg-brand-soft/50",
				"focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/12",
				isDragging && "border-brand bg-brand-soft",
				hasError && "border-rose-400",
			)}
		>
			<UploadCloud className="mb-2 size-8 text-brand" aria-hidden />
			<span className="text-base font-semibold text-ink">
				{FORM_COPY.dropTitle}
			</span>
			<span className="text-sm text-ink-muted">{FORM_COPY.browse}</span>
			<input
				id={inputId}
				type="file"
				accept={RESUME_FILE_ACCEPT}
				className="sr-only"
				aria-invalid={hasError}
				aria-describedby={hasError ? errorId : undefined}
				onChange={handleChange}
			/>
		</label>
	)
}
