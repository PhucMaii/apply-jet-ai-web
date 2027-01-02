export const APP_NAME = "ApplyJet AI"

/** Brand mark (icon only) — `public/applyjet-mark.svg` */
export const BRAND_LOGO_SRC = "/applyjet-mark.svg"

/** Full wordmark with tagline — `public/applyjet-logo-full.svg` */
export const BRAND_LOGO_FULL_SRC = "/applyjet-logo-full.svg"

/** Hero illustration — person celebrating a job offer */
export const HERO_OFFER_IMAGE_SRC = "/hero-offer-celebration.png"

/** Reddit Ads pixel ID used on `/lp/ads`. */
export const REDDIT_ADS_PIXEL_ID = "a2_j4v4yl9cxm2u" as const

export const ROUTES = {
	home: "/",
	login: "/login",
	signup: "/signup",
	authCallback: "/auth/callback",
	applications: "/applications",
	applicationCreate: "/applications/new",
	applicationDetail: "/applications/:applicationId",
	jobs: "/jobs",
	jobDetail: "/jobs/:jobId",
	profile: "/profile",
	privacy: "/privacy",
	terms: "/terms",
	support: "/support",
	adsLanding: "/lp/ads",
	resumeScore: "/resume-score",
	score: "/score",
	newsletterUnsubscribe: "/newsletter/unsubscribe",
	newsletterConfirm: "/newsletter/confirm",
	newsletterStop: "/newsletter/stop",
	newsletterFeedback: "/newsletter/feedback",
	blog: "/blog",
	blogCategory: "/blog/category/:categorySlug",
	blogHiring: "/blog/hiring",
	blogHiringPage: "/blog/hiring/:hiringSlug",
	blogHiringCityPage: "/blog/hiring/:hiringSlug/:citySlug",
	blogPost: "/blog/:slug",
	adminRedditPosts: "/admin/reddit-posts",
	adminRedditQueue: "/admin/reddit-posts/queue",
	adminRedditContent: "/admin/reddit-posts/content",
} as const

export function applicationDetailPath(applicationId: string) {
	return `/applications/${applicationId}`
}

export function jobDetailPath(jobId: number | string) {
	return `/jobs/${jobId}`
}

export function blogPostPath(slug: string) {
	return `/blog/${slug}`
}

export function blogCategoryPath(categorySlug: string) {
	return `/blog/category/${categorySlug}`
}

export function blogHiringPath(hiringSlug: string) {
	return `/blog/hiring/${hiringSlug}`
}

export function blogHiringCityPath(hiringSlug: string, citySlug: string) {
	return `/blog/hiring/${hiringSlug}/${citySlug}`
}

/** Supabase Edge Function names */
export const EDGE_FUNCTIONS = {
	stripeCheckout: "stripe-checkout",
	stripeCustomerPortal: "stripe-customer-portal",
	fetchRedditPosts: "fetch-reddit-posts",
	draftReply: "draft-reply",
	generateRedditMarketingWeek: "generate-reddit-marketing-week",
	answerApplicationQuestion: "answer-application-question",
	saveVisitorMatch: "save-visitor-match",
	claimVisitorMatch: "claim-visitor-match",
	newsletterConsent: "newsletter-consent",
	newsletterLink: "newsletter-link",
	newsletterKickstart: "newsletter-kickstart",
} as const

export const SUPPORT_EMAIL = "support@applyjetai.com"

export const LINKS = {
	extensionDownload: "https://chromewebstore.google.com/detail/applyjet-ai/epeoejbbnmghpbafefmjdjdeilngnnbg",
	contactMail: `mailto:${SUPPORT_EMAIL}`,
} as const

/** Production origin — used for canonical URLs, og:url and the sitemap. */
export const SITE_URL = "https://applyjetai.com"

export const SITE_NAME = "ApplyJet"

/** 1200×630 social share image — `public/og-default.jpg` */
export const DEFAULT_OG_IMAGE = "/og-default.jpg"

/** Default (homepage) title + description; mirrors `index.html`. */
export const META = {
	title: "ApplyJet — Find Jobs, Tailor Your Resume, Apply Faster",
	description:
		"Browse jobs, build an ATS-friendly resume, score it against each posting, and tailor with AI before you apply.",
} as const
