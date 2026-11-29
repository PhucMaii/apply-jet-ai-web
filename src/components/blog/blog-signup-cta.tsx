import { LandingSignupLink } from "@/components/landing/landing-signup-link"
import { Button } from "@/components/ui/button"
import { LANDING_PRIMARY_CTA_BUTTON_CLASS } from "@/lib/landing-copy"
import { cn } from "@/lib/utils"

const CTA_LABEL = "Build your resume free"

interface BlogSignupCtaProps {
	location: string
}

export function BlogSignupCta({ location }: BlogSignupCtaProps) {
	return (
		<aside
			className={cn(
				"mt-14 rounded-xl border border-landing-primary/25 bg-gradient-to-br",
				"from-landing-primary/10 via-landing-paper to-landing-sand/50 p-6 sm:p-8",
			)}
		>
			<p className="text-sm font-semibold uppercase tracking-wider text-landing-primary">
				Next step
			</p>
			<h2 className="mt-2 font-display text-2xl font-semibold text-landing-ink">
				Build a resume that fits the job—free
			</h2>
			<p className="mt-2 max-w-xl text-sm leading-relaxed text-landing-muted">
				Score your resume live against a job description, tailor your bullets,
				and apply with a stronger packet.
			</p>
			<Button
				size="lg"
				surface="light"
				className={cn("mt-5", LANDING_PRIMARY_CTA_BUTTON_CLASS)}
				asChild
			>
				<LandingSignupLink location={location} label={CTA_LABEL}>
					{CTA_LABEL}
				</LandingSignupLink>
			</Button>
		</aside>
	)
}
