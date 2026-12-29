import { Link } from "react-router-dom"
import { LandingSignupLink } from "@/components/landing/landing-signup-link"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/constants"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"

const { signup: SIGNUP_COPY } = RESUME_SCORE_COPY
const PRIMARY_ACTION_ID = SIGNUP_COPY.actions[0].id

export function SignupActions() {
	return (
		<div className="rounded-xl bg-brand-soft p-6">
			<h3 className="font-display text-xl font-semibold text-ink">
				{SIGNUP_COPY.title}
			</h3>
			<p className="mt-1 text-sm text-ink-muted">{SIGNUP_COPY.description}</p>
			<div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
				{SIGNUP_COPY.actions.map(({ id, label }) => (
					<Button
						key={id}
						variant={id === PRIMARY_ACTION_ID ? "default" : "secondary"}
						asChild
					>
						<LandingSignupLink location={`resume_score_${id}`} label={label}>
							{label}
						</LandingSignupLink>
					</Button>
				))}
			</div>
			<p className="mt-4 text-sm text-ink-muted">
				{SIGNUP_COPY.logInBefore}{" "}
				<Link
					to={ROUTES.login}
					className="font-semibold text-ink underline underline-offset-4"
				>
					{SIGNUP_COPY.logIn}
				</Link>
			</p>
		</div>
	)
}
