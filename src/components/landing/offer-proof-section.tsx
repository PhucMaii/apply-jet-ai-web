import { Link } from "react-router-dom"
import { motion, useReducedMotion } from "framer-motion"
import { Newspaper, ShieldCheck, UserRound } from "lucide-react"
import { LandingSectionHeading } from "@/components/landing/landing-section-heading"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/constants"
import { LANDING_EASE_OUT, landingRevealViewport } from "@/lib/landing-motion"
import { OFFER_COPY, kitReviewMailto } from "@/lib/offer-copy"
import { cn } from "@/lib/utils"

const PROOF_CARDS = [
	{
		key: "bin",
		icon: UserRound,
		title: OFFER_COPY.binReview.title,
		body: OFFER_COPY.binReview.body,
		cta: OFFER_COPY.binReview.cta,
		href: kitReviewMailto(),
	},
	{
		key: "refund",
		icon: ShieldCheck,
		title: OFFER_COPY.refund.title,
		body: OFFER_COPY.refund.landing,
		cta: OFFER_COPY.refund.termsCta,
		to: ROUTES.terms,
	},
	{
		key: "hiring",
		icon: Newspaper,
		title: OFFER_COPY.hiringInKit.title,
		body: OFFER_COPY.hiringInKit.body,
		cta: OFFER_COPY.hiringInKit.cta,
		to: ROUTES.blogHiring,
	},
] as const

export function OfferProofSection() {
	const reduceMotion = useReducedMotion()

	return (
		<section className="py-20 sm:py-28">
			<div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
				<LandingSectionHeading
					eyebrow={OFFER_COPY.kitExtras.eyebrow}
					title={OFFER_COPY.kitExtras.title}
					description={OFFER_COPY.kitExtras.description}
				/>

				<div className="mt-12 grid gap-5 md:grid-cols-3">
					{PROOF_CARDS.map((card, index) => {
						const Icon = card.icon

						return (
							<motion.article
								key={card.key}
								initial={reduceMotion ? false : { opacity: 0, y: 16 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={landingRevealViewport}
								transition={{
									duration: 0.5,
									ease: LANDING_EASE_OUT,
									delay: reduceMotion ? 0 : 0.06 * index,
								}}
								className={cn(
									"flex flex-col rounded-xl border border-hairline bg-surface p-6",
									"shadow-card sm:p-7",
								)}
							>
								<span
									className={cn(
										"flex size-10 items-center justify-center rounded-lg",
										"bg-brand-soft text-brand",
									)}
								>
									<Icon className="size-5" aria-hidden />
								</span>
								<h3 className="mt-4 font-display text-lg font-semibold text-ink">
									{card.title}
								</h3>
								<p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
									{card.body}
								</p>
								<div className="mt-5">
									<Button variant="ghost" size="sm" asChild>
										{"href" in card ? (
											<a href={card.href}>{card.cta}</a>
										) : (
											<Link to={card.to}>{card.cta}</Link>
										)}
									</Button>
								</div>
							</motion.article>
						)
					})}
				</div>
			</div>
		</section>
	)
}
