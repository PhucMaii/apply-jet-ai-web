import { LANDING_SECTION_ID } from "@/lib/landing/landing-section"
import type { LandingCopy } from "@/lib/landing-copy"
import { FEATURES } from "@/lib/features"
import {
	JOB_SEARCH_KIT_NAME,
	OFFER_COPY,
	REFUND_DAYS,
} from "@/lib/offer-copy"

const JOBS_HERO = {
	canadaMadeLabel: "For new grads applying right now",
	title: "Stop sending the same resume to every job.",
	description:
		"If callbacks have gone quiet, the posting isn't seeing your real experience. ApplyJet scores your resume against the job, rewrites the bullets that already happened, and tracks every apply.",
	socialProofTagline:
		"Same experience, three ways to write it — see the rewrite below. No fake reviews.",
	noCreditCardNote:
		`Free to start · ${OFFER_COPY.refund.short} on packs · No credit card`,
} as const

function isRegionalMarketing(text: string): boolean {
	return /pgwp|🍁|canada|canadian|toronto|vancouver|ircc|express entry/i.test(
		text,
	)
}

/**
 * When regional/PGWP messaging is disabled, rewrite marketing copy to a
 * generic jobs/apply focus and drop tracker-specific nav and cards.
 */
export function applyLandingFeatureFlags(copy: LandingCopy): LandingCopy {
	if (FEATURES.pgwp) return copy

	const faqItems = copy.faq.items.filter(
		(item) =>
			!isRegionalMarketing(item.question) &&
			!isRegionalMarketing(item.answer),
	)

	return {
		...copy,
		hero: {
			...copy.hero,
			canadaMadeLabel: JOBS_HERO.canadaMadeLabel,
			title: JOBS_HERO.title,
			description: JOBS_HERO.description,
			noCreditCardNote: JOBS_HERO.noCreditCardNote,
			socialProof: {
				...copy.hero.socialProof,
				tagline: JOBS_HERO.socialProofTagline,
			},
		},
		trustStrip: [
			"Tailor from the job board — one button",
			"Kanban board — drag to track applications",
			"Free live score vs any job posting",
			"ATS-friendly resume tools",
		],
		marketingNav: [
			{ hash: LANDING_SECTION_ID.jobsPreview, label: "Open jobs" },
			...copy.marketingNav.filter(
				(item) =>
					item.hash !== LANDING_SECTION_ID.pgwpTracker &&
					item.hash !== LANDING_SECTION_ID.jobsPreview,
			),
		],
		jobsPreview: {
			...copy.jobsPreview,
			title: "Browse real openings—tailor in one click.",
			description:
				"Search live roles by title and location. When one fits, hit Tailor with AI right on the job board—your application opens ready for that posting.",
			browseHint: "Free to explore. Tailor when you’re ready—one button away.",
		},
		howItWorks: {
			...copy.howItWorks,
			title: "From job board to tailored application in three steps.",
			description:
				"Start free. Bring your resume once, tailor from any posting, then track progress on a Kanban board.",
			steps: [
				{
					title: "Add your resume",
					body: "Upload a PDF or DOCX. ApplyJet parses it into editable sections—work, education, skills—so you never retype it.",
				},
				{
					title: "Tailor from the job board",
					body: "Find a role and press Tailor with AI. One button opens an application with your resume rewritten for that posting.",
				},
				{
					title: "Track on a Kanban board",
					body: "Drag applications from Saved to Applied, Interviewing, and Offer. Every card keeps your tailored resume attached.",
				},
			],
		},
		experienceBullets: {
			...copy.experienceBullets,
			title: "Generic bullets get filtered. Tailored bullets get read.",
			description:
				"Strong applications translate your real experience into the keywords and impact a posting is scanning for—without inventing work you didn’t do.",
			jobContext: {
				...copy.experienceBullets.jobContext,
				company: "Northshore Pay · Fintech",
				snippet:
					"Looking for someone with React, Node.js, and PostgreSQL experience. You’ll ship features with product and design, keep production reliable, and communicate clearly with the team.",
			},
			principles: [
				{
					title: "Use the posting’s words",
					body: "If the role asks for React and production reliability, say that—not “various technologies.”",
				},
				{
					title: "Keep the proof, change the framing",
					body: "Your degree, internships, and jobs are real. Rewrite them so an ATS can map them to this role.",
				},
				{
					title: "Lead with impact",
					body: "Start with what changed because of you. That’s how you get past a six-second skim.",
				},
			],
			tiers: copy.experienceBullets.tiers.map((tier) => ({
				...tier,
				subtitle:
					tier.key === "bad"
						? "Hides the work you already did"
						: isRegionalMarketing(tier.subtitle)
							? tier.key === "good"
								? "Honest — but not written for this role"
								: "Same experience — role-specific language"
							: tier.subtitle,
				verdict: isRegionalMarketing(tier.verdict)
					? tier.key === "bad"
						? "Vague, missing keywords. Easy for an ATS to skip."
						: tier.key === "good"
							? "Readable and true, but not mapped to this posting’s language."
							: "Your real work, rewritten so employers and ATS can recognize the fit."
					: tier.verdict,
				takeaways: tier.takeaways.map((item) => {
					const withoutRegion = isRegionalMarketing(item)
						? item
								.replace(/Canadian posting/gi, "posting")
								.replace(/Canadian /gi, "")
								.replace(/any country, any company/gi, "any company")
						: item
					return withoutRegion
						.replace(
							/International work is invisible, not translated/i,
							"The work is there, but the posting cannot see it",
						)
						.replace(
							/International background stays true—just readable here/i,
							"The same background stays true—just easier to read",
						)
						.replace(
							/Could belong to any country, any company/i,
							"Could belong to any company",
						)
				}),
			})),
			footerNote:
				"ApplyJet reads your resume and the job description, then rewrites your experience bullets for that application. We don’t invent jobs you didn’t have—we help ATS systems and recruiters understand the ones you did.",
		},
		builtForCanada: {
			...copy.builtForCanada,
			eyebrow: "Built for job seekers",
			title: "Tools for finding roles and applying with a stronger resume.",
			description:
				"Plain facts about what the product does—no over-claiming.",
			items: [
				{
					title: "ATS-friendly resumes",
					body: "Build a clean resume format that applicant tracking systems can parse without drama.",
				},
				{
					title: "Language the posting recognizes",
					body: "Tailor bullets to the job’s keywords so your experience maps to what employers are scanning for.",
				},
				{
					title: "Live match scoring",
					body: "Paste a job description and see fit, gaps, and suggestions before you apply.",
				},
				{
					title: "Job applications only",
					body: "We help you write, score, and send stronger applications—not immigration or legal advice.",
				},
			],
		},
		features: {
			...copy.features,
			title: "Tailor from the job board. Track everything on a Kanban.",
			description:
				"One button to tailor an application to any posting—then drag cards across a board as you hear back.",
		},
		pricing: {
			...copy.pricing,
			title: "Free to build. One kit when you're applying in volume.",
			description:
				`The builder, live scoring, and core suggestions stay free. The ${JOB_SEARCH_KIT_NAME} is ${OFFER_COPY.kit.price} once: ${OFFER_COPY.kit.desc}`,
			oneTimeLabel: "One-time",
			plans: {
				...copy.pricing.plans,
				starter: {
					...copy.pricing.plans.starter,
					desc: "Free forever builder—plus free live scoring, match suggestions, and AI tries to start.",
					ctaSubtext: JOBS_HERO.noCreditCardNote,
				},
			},
		},
		faq: {
			...copy.faq,
			title: "Straight answers.",
			items: [
				...faqItems.filter(
					(item) =>
						item.question !== "Is the resume builder still free?",
				),
				{
					question: "Is the resume builder still free?",
					answer:
						"Yes. The builder, live scoring, and core match suggestions stay free. Upgrade only if you need more AI, letters, or contacts.",
				},
				{
					question: `What's in the ${JOB_SEARCH_KIT_NAME}?`,
					answer:
						`50 tailored resumes, 50 cover letters, 50 downloads, 25 hiring-contact searches, live hiring pages, and one resume review with Bin. ${OFFER_COPY.kit.price} once. ${OFFER_COPY.refund.short} if it isn't useful.`,
				},
				{
					question: "Does Bin actually review my resume?",
					answer:
						"Yes. Buy the kit, then email your resume from the billing page. Bin reads it himself and sends notes, typically within a few business days. One review per kit — that's a real capacity limit, not a countdown timer.",
				},
				{
					question: "Can I get a refund?",
					answer:
						`Yes on one-time packs. Email support within ${REFUND_DAYS} days of purchase.`,
				},
				{
					question: "Do you invent experience for me?",
					answer:
						"No. We rewrite and reframe the work you’ve already done so it matches the posting’s language—without inventing jobs you didn’t have.",
				},
			],
		},
		privacyTrust: {
			...copy.privacyTrust,
			statement:
				`Your resume stays private. We never sell your data. ${OFFER_COPY.refund.short} on one-time packs.`,
		},
		finalCta: {
			...copy.finalCta,
			title: "Ready to tailor from the board and track every apply?",
			description:
				"Join ApplyJet free. Browse jobs, tailor in one click, and drag applications across a Kanban board—no credit card required.",
		},
		footer: {
			...copy.footer,
			tagline:
				"Free resume builder and job tools—one-click tailor from the job board, Kanban tracking, live scoring, and cover letters.",
			copyrightNote: "Resume and job-application help only.",
		},
		meta: {
			title: "ApplyJet — Tailor From the Job Board, Track on Kanban",
			description:
				"Browse jobs, tailor your resume in one click, and track applications on a drag-and-drop Kanban board.",
		},
	}
}
