import type { FormEvent, KeyboardEvent } from "react"
import { Loader2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import { PROFILE_SURFACE } from "@/lib/profile-surface"

interface ApplicationQaComposerProps {
	value: string
	disabled: boolean
	onChange: (value: string) => void
	onSubmit: () => void
}

export function ApplicationQaComposer({
	value,
	disabled,
	onChange,
	onSubmit,
}: ApplicationQaComposerProps) {
	const fieldId = "application-qa-question"

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		onSubmit()
	}

	function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault()
			onSubmit()
		}
	}

	return (
		<form
			onSubmit={handleSubmit}
			className="border-t border-neutral-200 bg-white p-3 sm:p-4"
		>
			<Label htmlFor={fieldId} className={PROFILE_SURFACE.fieldLabel}>
				{APPLICATION_QA_COPY.composerLabel}
			</Label>
			<div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
				<Textarea
					id={fieldId}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={APPLICATION_QA_COPY.composerPlaceholder}
					className={`${PROFILE_SURFACE.fieldTextarea} min-h-[88px]`}
					disabled={disabled}
				/>
				<Button
					type="submit"
					className="h-11 shrink-0 gap-2 sm:w-auto"
					disabled={disabled || !value.trim()}
				>
					{disabled ? (
						<Loader2 className="size-4 animate-spin" aria-hidden />
					) : (
						<Send className="size-4" aria-hidden />
					)}
					{disabled
						? APPLICATION_QA_COPY.sending
						: APPLICATION_QA_COPY.send}
				</Button>
			</div>
		</form>
	)
}
