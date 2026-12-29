import { SUPPORT_EMAIL } from "@/lib/constants"

export const REFUND_DAYS = 14

export const JOB_SEARCH_KIT_NAME =
	"International Grad Job Search Kit" as const

export const JOB_SEARCH_KIT_SHORT_NAME = "Job Search Kit" as const

export const OFFER_COPY = {
	kit: {
		name: JOB_SEARCH_KIT_NAME,
		shortName: JOB_SEARCH_KIT_SHORT_NAME,
		price: "$9.99",
		period: "one-time",
		desc:
			`50 tailored applications, live hiring pages, and a resume review with Bin. ${REFUND_DAYS}-day refund.`,
		cta: "Get the Job Search Kit",
		badge: "The kit",
		ctaSubtext: `${REFUND_DAYS}-day refund · One resume review with Bin`,
		features: [
			"50 AI resume tailors",
			"50 cover letters",
			"50 resume downloads",
			"25 hiring contacts",
			"Live hiring pages — who's hiring now",
			"One resume review with Bin",
			`${REFUND_DAYS}-day refund if it isn't useful`,
		],
	},
	refund: {
		days: REFUND_DAYS,
		short: `${REFUND_DAYS}-day refund`,
		title: `${REFUND_DAYS}-day refund if it isn't useful`,
		landing:
			`Email support within ${REFUND_DAYS} days of a one-time pack purchase if it isn't useful. We'll refund it.`,
		billingNote:
			`One-time packs include a ${REFUND_DAYS}-day refund. Email support with your account address.`,
		termsCta: "Read the refund terms",
		requestCta: `Request a ${REFUND_DAYS}-day refund`,
	},
	binReview: {
		title: "One resume review with Bin",
		eyebrow: "Included in the kit",
		body:
			"After you buy the Job Search Kit, email your resume. Bin reads it and sends notes — typically within a few business days. One review per kit.",
		cta: "Email Bin a resume to review",
		billingTitle: "Founder resume review",
		billingBody:
			"The Job Search Kit includes one resume review with Bin. Send your current resume and the roles you're applying for.",
	},
	hiringInKit: {
		title: "Live hiring pages",
		body:
			"See who's hiring this week — entry-level, remote, new-grad, and by field. Updated from real postings.",
		cta: "Browse who's hiring",
	},
	kitExtras: {
		eyebrow: "Included in the kit",
		title: "What credit packs usually skip.",
		description:
			`A founder resume review, live Canadian hiring pages, and a ${REFUND_DAYS}-day refund. No fake countdown.`,
	},
	proof: {
		eyebrow: "What actually changes",
		title: "Same experience. Three ways to write it. No fake quotes.",
		description:
			"We don't invent reviews. Below is a real rewrite of the same bullets — vague, honest, then tailored to a posting.",
		cta: "See the rewrite",
	},
} as const

export function kitReviewMailto(): string {
	const subject = `${JOB_SEARCH_KIT_NAME} resume review`
	const body = [
		"Hi Bin,",
		"",
		`I bought the ${JOB_SEARCH_KIT_NAME}. Please review my resume.`,
		"",
		"Account email:",
		"",
		"Roles I'm applying for:",
		"",
		"(Paste or attach your current resume.)",
		"",
	].join("\n")

	return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function refundMailto(): string {
	const subject = `${REFUND_DAYS}-day refund request`
	const body = [
		"Hi ApplyJet,",
		"",
		"I'd like a refund on my one-time pack purchase.",
		"",
		"Account email:",
		"",
		"Purchase date (if you know it):",
		"",
	].join("\n")

	return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
