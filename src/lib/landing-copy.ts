import { LANDING_SECTION_ID } from "@/lib/landing/landing-section"
import type {
	ExperienceBulletTierKey,
	LandingNavItem,
} from "@/lib/landing/landing-section"
import { OFFER_COPY } from "@/lib/offer-copy"
import { withPgwpLeaf } from "@/lib/pgwp-copy"

export type { ExperienceBulletTierKey } from "@/lib/landing/landing-section"

/** Primary conversion CTA — one label everywhere on the marketing site. */
export const LANDING_PRIMARY_CTA = "Build your resume free" as const

/** Returning-user link copy for secondary auth moments. */
export const LANDING_LOGIN_LINK = "Already have an account? Log in" as const

/** Shared Tailwind classes for the dominant landing primary button. */
export const LANDING_PRIMARY_CTA_BUTTON_CLASS =
	"gap-2 bg-landing-primary text-white hover:bg-landing-primary-hover hover:scale-[1.02] hover:shadow-none active:scale-[0.98]"

/** Reassurance copy shown under free-entry CTAs. */
export const LANDING_NO_CREDIT_CARD_NOTE =
	"Free builder · PGWP tracker included · No credit card" as const

/**
 * Marketing copy for the homepage and shared landing variants.
 * Audience: international students and immigrants in Canada on a PGWP.
 */
export const LANDING_COPY = {
	hero: {
		canadaMadeLabel: "Built by Canadians, for Canadians",
		title: "Your PGWP has a clock. Your resume shouldn’t waste it.",
		description:
			"If you’re an international student or recent grad in Canada, you already know the pressure: a PGWP with a real expiry date, and job posts that still say “Canadian experience required.” ApplyJet is a free resume builder that helps you reframe the work you’ve already done—so Canadian employers and ATS systems can actually see it. This is job-application help, not immigration advice.",
		primaryCta: LANDING_PRIMARY_CTA as string,
		noCreditCardNote: LANDING_NO_CREDIT_CARD_NOTE as string,
		socialProof: {
			rating: 4.9,
			label: "from early users",
			tagline:
				"Track your PGWP window. Score your resume against Canadian job postings. Improve before you apply.",
		},
	},
	tryItNow: {
		sectionId: "try-it-now",
		eyebrow: "Try it now",
		title: "Add your resume. Paste the job. See what changes.",
		description:
			"Get a feel for ApplyJet before you sign up—upload or paste your resume, then add the posting you're targeting.",
		resume: {
			label: "Your resume",
			modes: {
				upload: "Upload file",
				paste: "Paste text",
			},
			dropzoneDefault: "Drop your resume here or click to browse",
			dropzoneDragHover: "Release to upload your resume",
			acceptedTypes: "PDF or DOCX",
			removeFile: "Remove file",
			replaceFile: "Replace",
			paste: {
				label: "Resume text",
				placeholder: "Paste your resume text here…",
				charCountLabel: "{count} characters",
				clear: "Clear text",
			},
		},
		jobDescription: {
			label: "Job description",
			placeholder: "Paste the job description here…",
			charCountLabel: "{count} characters",
		},
		cta: "Tailor My Resume",
		loading: "Tailoring your resume…",
		results: {
			lockMessage: "Sign up to keep building and tailoring resumes",
			signupCta: LANDING_PRIMARY_CTA,
			downloadTitle: "Your tailored resume is ready",
			downloadDescription:
				"Download the PDF below. Create a free account to save it and keep building.",
			downloadCta: "Download resume",
			downloadLastCta: "Download tailored resume",
			downloadLoading: "Downloading…",
			downloadFilename: "tailored-resume.pdf",
			scoreHeading: "Match score vs job description",
			scoreBefore: "Before",
			scoreAfter: "After",
		},
	},
	trustStrip: [
		withPgwpLeaf("PGWP countdown on your dashboard"),
		"Tailor from the job board — one button",
		"Kanban board — drag to track applications",
		"Resume help only — not immigration advice",
	],
	marketingNav: [
		{ hash: LANDING_SECTION_ID.jobsPreview, label: "Open jobs" },
		{ hash: LANDING_SECTION_ID.howItWorks, label: "How it works" },
		{ hash: LANDING_SECTION_ID.pgwpTracker, label: withPgwpLeaf("PGWP tracker") },
		{ hash: LANDING_SECTION_ID.features, label: "Features" },
		{ hash: LANDING_SECTION_ID.pricing, label: "Pricing" },
		{ hash: LANDING_SECTION_ID.faq, label: "FAQ" },
	] as LandingNavItem[],
	jobsPreview: {
		sectionId: LANDING_SECTION_ID.jobsPreview,
		eyebrow: "Open jobs",
		title: "Browse real openings—tailor in one click.",
		description:
			"Search live roles by title and location. When one fits, hit Tailor with AI right on the job board—your application opens with a resume already rewritten for that posting.",
		browseCta: "Browse all jobs",
		browseGhostCta: "Explore openings",
		browseHint: "Free to explore. Tailor when you’re ready—one button away.",
		cardCta: "Tailor with AI",
		nearYouLabel: (place: string) => `Near ${place}`,
		fallbackLabel: "Openings in the US & Canada",
		loadingLabel: "Loading openings…",
		emptyTitle: "New roles are on the way",
		emptyBody: "Check the jobs board for the latest openings.",
	},
	pgwpFeature: {
		sectionId: LANDING_SECTION_ID.pgwpTracker,
		eyebrow: withPgwpLeaf("PGWP tracker"),
		title: "See your days left every time you sit down to apply.",
		description:
			"Add your PGWP expiry date once. We keep it visible on your applications page—and as a small reminder in the header—so the clock stays honest without taking over your day. The beaver beside your countdown picks up speed as the window gets shorter. It’s a planning aid, not a status check with IRCC.",
		preview: {
			daysValue: "142",
			daysLabel: "days left on your PGWP",
			daysBadge: "142d left",
			expiryLabel: "Expires August 18, 2027",
			message: "Your window is open — keep building momentum.",
			mascotPhase: "focus" as const,
		},
		mascotLegendTitle: "Your beaver keeps pace with your window",
		mascotLegend: [
			{
				key: "healthy" as const,
				label: "180+ days left",
				caption: "Calm and ready",
			},
			{
				key: "focus" as const,
				label: "90–180 days left",
				caption: "Time to pick up speed",
			},
			{
				key: "critical" as const,
				label: "Last 30 days",
				caption: "Sprint for interviews",
			},
		],
		disclaimer:
			"Your expiry date is stored for you only. Verify dates with IRCC. ApplyJet does not provide immigration or legal advice.",
	},
	howItWorks: {
		eyebrow: "How it works",
		title: "From PGWP pressure to a job-ready resume—in four steps.",
		description:
			"Start free. Add your expiry date, tailor from the job board in one click, then track every application on a Kanban board.",
		steps: [
			{
				title: "Create your free account",
				body: "Sign up with email or Google. Your resume workspace is ready right away—nothing to install.",
			},
			{
				title: withPgwpLeaf("Add your PGWP expiry date"),
				body: "Enter it once. You’ll see days remaining while you apply—so the window stays visible, not something you check in a panic.",
			},
			{
				title: "Tailor from the job board",
				body: "Browse openings and press Tailor with AI. One button opens an application with your resume rewritten for that Canadian posting.",
			},
			{
				title: "Track on a Kanban board",
				body: "Drag cards from Saved to Applied, Interviewing, and Offer. Keep the tailored resume, cover letter, and hiring contacts on each card.",
			},
		],
	},
	experienceBullets: {
		sectionId: LANDING_SECTION_ID.whyWording,
		eyebrow: "Why AI tailoring helps",
		title:
			"“No Canadian experience” is a real filter. Your bullets are how you answer it.",
		description:
			"That line isn’t a verdict on your skills. It’s often an ATS and recruiter shortcut. Strong applications don’t invent a Canadian past—they translate international education and work into the keywords, metrics, and impact a Canadian posting is actually scanning for.",
		jobContext: {
			label: "The job you're applying to",
			role: "Full Stack Developer",
			company: "Northshore Pay · Fintech · Toronto",
			snippet:
				"Looking for someone with React, Node.js, and PostgreSQL experience. You’ll ship features with product and design, keep production reliable, and communicate clearly with a Canadian team.",
			keywords: [
				"React",
				"Node.js",
				"PostgreSQL",
				"cross-functional",
				"production",
			],
		},
		principles: [
			{
				title: "Use the posting’s words",
				body: "If a Canadian employer asks for React and production reliability, say that—not “various technologies overseas.”",
			},
			{
				title: "Keep the proof, change the framing",
				body: "Your degree, internships, and jobs are real. Rewrite them so a Toronto ATS can map them to this role.",
			},
			{
				title: "Lead with impact",
				body: "Start with what changed because of you. That’s how you get past a six-second skim.",
			},
		],
		tiers: [
			{
				key: "bad" as ExperienceBulletTierKey,
				label: "Filtered out",
				subtitle: "Hides international experience",
				verdict:
					"Vague, no Canadian posting keywords. Easy for an ATS to skip as “not a local fit.”",
				bullets: [
					"Worked on web development projects using various technologies",
					"Helped the team with backend tasks and fixed bugs when needed",
					"Participated in meetings and communicated with other departments",
				],
				takeaways: [
					"No React, Node.js, or PostgreSQL mentioned",
					"International work is invisible, not translated",
					"Zero metrics or outcomes",
				],
			},
			{
				key: "good" as ExperienceBulletTierKey,
				label: "Clear",
				subtitle: "Honest — but not written for Canada",
				verdict:
					"Readable and true, but not mapped to this Toronto posting’s language.",
				bullets: [
					"Built React and Node.js features for the customer dashboard",
					"Improved API response time by optimizing slow database queries",
					"Collaborated with designers and product managers on new features",
				],
				takeaways: [
					"Mentions some relevant stack",
					"Still doesn’t echo production reliability or team language",
					"Could belong to any country, any company",
				],
			},
			{
				key: "excellent" as ExperienceBulletTierKey,
				label: "Tailored",
				subtitle: "Same experience — Canadian posting language",
				verdict:
					"Your real work, rewritten so a Canadian employer and ATS can recognize the fit.",
				bullets: [
					"Shipped React + Node.js dashboard features for 12K daily users; cut API latency 40% via query caching and connection pooling",
					"Worked cross-functionally with product and design—delivered 6 major features ahead of quarterly roadmap",
					"Hardened REST endpoints for production reliability; reduced incidents 30% quarter-over-quarter",
				],
				takeaways: [
					"Keywords from the Canadian posting, used honestly",
					"Metrics on users, latency, delivery, and reliability",
					"International background stays true—just readable here",
				],
				isGenerated: true,
			},
		],
		footerNote:
			"ApplyJet reads your resume and the job description, then rewrites your experience bullets for that application. We don’t invent Canadian jobs you didn’t have. We help Canadian ATS systems and recruiters understand the ones you did.",
	},
	builtForCanada: {
		sectionId: LANDING_SECTION_ID.builtForCanada,
		eyebrow: "Built by Canadians, for Canadians",
		title: "Made for people job hunting here—not a US playbook with the names swapped.",
		description:
			"We’re a Canadian team. These are plain facts about what the product does—no over-claiming, no immigration promises.",
		items: [
			{
				title: "Canadian resume conventions",
				body: "Build a clean, ATS-friendly resume in the format Canadian employers actually scan—not a US-only template with different visa jargon.",
			},
			{
				title: "Language Canadian ATS systems recognize",
				body: "Tailor bullets to the posting’s keywords so your international education and work can show up in the same language the job uses.",
			},
			{
				title: "A PGWP window you can see",
				body: "The countdown lives in your dashboard because time is part of this search. It does not replace IRCC, a lawyer, or an immigration consultant.",
			},
			{
				title: "Job applications only",
				body: "We help you write, score, and send stronger applications. We do not file Express Entry, advise on PGWP eligibility, or offer legal advice.",
			},
		],
	},
	features: {
		eyebrow: "What you get",
		title: "Tailor from the job board. Track everything on a Kanban.",
		description:
			"Find a role, hit one button to tailor your application, then drag it across a board as you hear back—score, keywords, and cover letters included.",
		scoring: {
			eyebrow: "ATS match score",
			title: "Know where you stand before you hit apply.",
			body: "Paste any posting and get a live 0–100 score that updates as you edit. It breaks down why—skills, experience, and wording—so you fix the parts that move the number.",
			points: [
				"Updates live as you type",
				"Free on every application",
				"Explains each point it takes off",
			],
		},
		keywords: {
			eyebrow: "Keyword gaps",
			title: "See the exact words the posting is scanning for.",
			body: "ApplyJet pulls the skills and phrases from the job description and checks them against your resume. Add what’s missing in one click—only where it’s true.",
			matchedLabel: "In your resume",
			missingLabel: "Missing",
		},
		jobBoardTailor: {
			eyebrow: "One-click tailor",
			title: "Tailor your application right from the job board.",
			body: "No copy-paste detour. Spot a role, press Tailor with AI, and ApplyJet opens an application with your resume already rewritten for that posting—one button away.",
			buttonLabel: "Tailor with AI",
			jobTitle: "Machine Learning Engineer",
			company: "Cobalt · Vancouver",
		},
		tracking: {
			eyebrow: "Kanban board",
			title: "Track applications with drag-and-drop.",
			body: "Move cards from Saved to Applied, Interviewing, Offer, and Rejected as you hear back. Every card keeps the tailored resume, cover letter, and posting attached.",
			dragHint: "Drag cards between columns, or use the status menu on each card.",
			imageAlt:
				"ApplyJet applications Kanban board with Saved, Applied, Interviewing, Offer, and Rejected columns",
			imageSrc: "/landing/applications-kanban.png",
		},
	},
	testimonials: {
		eyebrow: OFFER_COPY.proof.eyebrow,
		title: OFFER_COPY.proof.title,
		description: OFFER_COPY.proof.description,
	},
	privacyTrust: {
		statement: "Your resume stays private. We never sell your data.",
	},
	pricing: {
		eyebrow: "Pricing",
		title: "Free to build. One kit when you're applying in volume.",
		description:
			`The builder, live scoring, and core suggestions stay free. The ${OFFER_COPY.kit.name} is ${OFFER_COPY.kit.price} once: ${OFFER_COPY.kit.desc}`,
		monthlyLabel: "Monthly",
		oneTimeLabel: "One-time packs",
		plans: {
			starter: {
				name: "Starter",
				price: "$0",
				period: "/month",
				desc: "Free forever builder—plus PGWP tracker, free live scoring, match suggestions, and AI tries to start.",
				features: [
					"Resume builder—free forever",
					"Free live score vs job description",
					"Free core match suggestions",
					"10 free AI tries to start",
					"5 cover letters",
					"5 resume downloads",
				],
				cta: LANDING_PRIMARY_CTA as string,
				badge: "Free forever",
				ctaSubtext: LANDING_NO_CREDIT_CARD_NOTE as string,
			},
			pro: {
				name: "Pro",
				price: "$19.99",
				period: "/month",
				desc: "Unlimited AI, cover letters, and hiring contacts for an active search.",
				features: [
					"Unlimited AI resume tailoring",
					"Unlimited cover letters",
					"Unlimited resume downloads",
					"Hiring contacts finding",
					"Everything in Starter",
				],
				cta: "Go Pro",
				highlight: true,
				badge: "Best Value",
			},
			internPack: {
				name: "Intern Pack",
				price: "$5.99",
				period: "one-time",
				desc: "A small credit boost—no subscription required.",
				features: [
					"10 AI generations",
					"10 cover letters",
					"10 resume downloads",
					OFFER_COPY.refund.short,
				],
				cta: "Buy Intern Pack",
				ctaSubtext: OFFER_COPY.refund.short,
			},
			juniorPack: {
				name: OFFER_COPY.kit.name,
				price: OFFER_COPY.kit.price,
				period: OFFER_COPY.kit.period,
				desc: OFFER_COPY.kit.desc,
				features: [...OFFER_COPY.kit.features],
				cta: OFFER_COPY.kit.cta,
				badge: OFFER_COPY.kit.badge,
				ctaSubtext: OFFER_COPY.kit.ctaSubtext,
				highlight: true,
			},
			advancedPack: {
				name: "Advanced Pack",
				price: "$14.99",
				period: "one-time",
				desc: "The largest one-time pack for a busy application season.",
				features: [
					"100 AI generations",
					"100 cover letters",
					"100 resume downloads",
					"50 hiring contacts",
					OFFER_COPY.refund.short,
				],
				cta: "Buy Advanced Pack",
				ctaSubtext: OFFER_COPY.refund.short,
			},
		},
	},
	faq: {
		sectionId: LANDING_SECTION_ID.faq,
		eyebrow: "FAQ",
		title: "Straight answers—especially the immigration ones.",
		items: [
			{
				question: "Does this help with visa or PR applications?",
				answer:
					"No. ApplyJet is a resume and job-application tool. We do not prepare Express Entry profiles, or file anything with IRCC. If you need immigration help, talk to IRCC or a licensed professional.",
			},
			{
				question: "Is the PGWP tracker legal or immigration advice?",
				answer:
					"No. It’s a personal countdown based on the expiry date you enter. Always confirm dates and status with IRCC. We don’t track your legal status.",
			},
			{
				question: "Will this get me a job before my PGWP expires?",
				answer:
					"We can’t promise that. What we can do is help you apply with a clearer resume, a live match score, and language Canadian employers and ATS systems are more likely to recognize—while keeping your remaining time in view.",
			},
			{
				question: "I keep hearing “no Canadian experience.” Does this fix that?",
				answer:
					"It doesn’t invent Canadian jobs you didn’t have. It helps you describe real international education and work in the words a Canadian posting uses, so you’re less likely to be filtered out for sounding “generic” or “from elsewhere.”",
			},
			{
				question: "Is the resume builder still free?",
				answer:
					"Yes. The builder, live scoring, and core match suggestions stay free. You can try AI, then buy a one-time pack only if you need more.",
			},
		],
	},
	finalCta: {
		title: "Ready to stop wasting days on a resume that doesn’t travel?",
		description:
			"Join ApplyJet free. Track your PGWP, tailor from the job board in one click, and drag applications across a Kanban board. Job applications only—not immigration advice.",
		primaryCta: LANDING_PRIMARY_CTA as string,
		loginLink: LANDING_LOGIN_LINK as string,
	},
	footer: {
		tagline:
			"Free resume builder for international grads and PGWP holders in Canada—one-click job-board tailor, Kanban tracking, and a PGWP countdown. Not immigration advice.",
		copyrightNote:
			"Built by Canadians, for Canadians. Resume help only.",
		productLinks: {
			features: {
				label: "Features",
				hash: LANDING_SECTION_ID.features,
			},
			wording: {
				label: "Why AI tailoring",
				hash: LANDING_SECTION_ID.whyWording,
			},
			pgwp: {
				label: withPgwpLeaf("PGWP tracker"),
				hash: LANDING_SECTION_ID.pgwpTracker,
			},
			faq: {
				label: "FAQ",
				hash: LANDING_SECTION_ID.faq,
			},
		},
	},
	meta: {
		title:
			"ApplyJet — Free Resume Builder for PGWP Holders in Canada",
		description:
			"Track your PGWP expiry, tailor applications from the job board in one click, and manage them on a Kanban board. Not immigration advice—job application help only.",
	},
}

export type LandingCopy = typeof LANDING_COPY

