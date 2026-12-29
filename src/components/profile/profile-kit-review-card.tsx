import { Link } from "react-router-dom"
import { UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { ROUTES } from "@/lib/constants"
import { DASHBOARD_THEME } from "@/lib/dashboard-theme"
import {
	OFFER_COPY,
	kitReviewMailto,
	refundMailto,
} from "@/lib/offer-copy"
import { cn } from "@/lib/utils"

export function ProfileKitReviewCard() {
	return (
		<Card variant="solid" className={DASHBOARD_THEME.card}>
			<CardHeader className="space-y-3 pb-2">
				<CardTitle className="flex items-start gap-3 font-display text-xl text-neutral-900">
					<span
						className={cn(
							"flex size-10 shrink-0 items-center justify-center",
							DASHBOARD_THEME.billingIconWrap,
						)}
					>
						<UserRound className="size-5" aria-hidden />
					</span>
					<span className="pt-0.5">{OFFER_COPY.binReview.billingTitle}</span>
				</CardTitle>
				<CardDescription
					className={cn(
						"pl-[3.25rem] text-pretty leading-relaxed",
						DASHBOARD_THEME.cardDescription,
					)}
				>
					{OFFER_COPY.binReview.billingBody}
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4 pl-[3.25rem] pt-4">
				<div className="flex flex-wrap gap-3">
					<Button asChild>
						<a href={kitReviewMailto()}>{OFFER_COPY.binReview.cta}</a>
					</Button>
					<Button variant="outline" asChild>
						<a href={refundMailto()}>{OFFER_COPY.refund.requestCta}</a>
					</Button>
				</div>
				<p className="text-xs leading-relaxed text-neutral-500">
					{OFFER_COPY.refund.billingNote}{" "}
					<Link to={ROUTES.terms} className={DASHBOARD_THEME.link}>
						{OFFER_COPY.refund.termsCta}
					</Link>
				</p>
			</CardContent>
		</Card>
	)
}
