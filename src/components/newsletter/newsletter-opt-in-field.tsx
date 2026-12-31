import type { ChangeEvent } from "react"
import { NEWSLETTER_COPY } from "@/lib/newsletter-copy"

const FIELD_ID = "newsletter-opt-in"
const HINT_ID = `${FIELD_ID}-hint`

interface NewsletterOptInFieldProps {
	isChecked: boolean
	onChange: (isChecked: boolean) => void
}

/** Starts unticked: consent has to be the person's own action. */
export function NewsletterOptInField({
	isChecked,
	onChange,
}: NewsletterOptInFieldProps) {
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		onChange(event.target.checked)
	}

	return (
		<div className="flex items-start gap-3 py-1">
			<input
				id={FIELD_ID}
				type="checkbox"
				checked={isChecked}
				onChange={handleChange}
				aria-describedby={HINT_ID}
				className="mt-0.5 size-4 shrink-0 cursor-pointer accent-landing-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-primary"
			/>
			<div className="text-sm leading-relaxed">
				<label
					htmlFor={FIELD_ID}
					className="cursor-pointer font-medium text-landing-ink"
				>
					{NEWSLETTER_COPY.signupLabel}
				</label>
				<p id={HINT_ID} className="text-landing-muted">
					{NEWSLETTER_COPY.signupHint}
				</p>
			</div>
		</div>
	)
}
