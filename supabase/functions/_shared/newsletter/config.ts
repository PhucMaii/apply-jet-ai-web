/** Everything about the newsletter that may need tuning, in one place. */

export const CAMPAIGN = { monday: "monday", friday: "friday" } as const
export type Campaign = (typeof CAMPAIGN)[keyof typeof CAMPAIGN]

export const NEWSLETTER = {
	/** Skip a Monday email with fewer open jobs than this. */
	minJobs: 3,
	maxJobs: 5,
	/** Skip a Friday email when fewer postings could be checked. */
	minPostings: 5,
	maxSkillJobs: 3,
	/** A skill must be in this many postings before we call it common. */
	minSkillPostings: 3,
	minSkillShare: 0.15,
	maxYearsExperience: 3,
	topCities: 3,
	/** What the reader did counts for this long. */
	interestDays: 30,
	/** Signals needed before activity replaces a saved target role. */
	minSignalsToOverrideRole: 2,
	/** A job is not repeated to the same person within this time. */
	repeatJobDays: 28,
	personalWindowDays: 14,
	generalWindowDays: 7,
} as const

const SITE_ORIGIN = "https://www.applyjetai.com"
const MAILGUN_DOMAIN = "mg.applyjetai.com"
const LIVE_VALUE = "true"

export interface NewsletterConfig {
	/** False means test mode: only `testEmail` can receive anything. */
	isLive: boolean
	testEmail: string
	/** Postal address required by anti-spam law. Empty blocks all sending. */
	mailingAddress: string
	siteOrigin: string
	scoreUrl: string
	functionsUrl: string
	from: string
	replyTo: string
	mailgunDomain: string
	mailgunApiKey: string
	mailgunWebhookKey: string
	/** Signs unsubscribe, confirm, stop and feedback links. */
	signingSecret: string
	/** Proves a request to `newsletter-run` came from our own schedule. */
	cronSecret: string
}

export function readNewsletterConfig(
	getEnv: (name: string) => string | undefined,
): NewsletterConfig {
	const read = (name: string, fallback = "") => getEnv(name)?.trim() || fallback
	const siteOrigin = read("NEWSLETTER_SITE_ORIGIN", SITE_ORIGIN)
	return {
		isLive: read("NEWSLETTER_LIVE") === LIVE_VALUE,
		testEmail: read("NEWSLETTER_TEST_EMAIL"),
		mailingAddress: read("NEWSLETTER_MAILING_ADDRESS"),
		siteOrigin,
		scoreUrl: read("NEWSLETTER_SCORE_URL", `${siteOrigin}/resume-score`),
		functionsUrl: `${read("SUPABASE_URL")}/functions/v1`,
		from: read("NEWSLETTER_FROM", `Bin from ApplyJet <bin@${MAILGUN_DOMAIN}>`),
		replyTo: read("NEWSLETTER_REPLY_TO", "support@applyjetai.com"),
		// The shared MAILGUN_DOMAIN secret is still the sandbox, so the
		// newsletter always sends from the real ApplyJet domain.
		mailgunDomain: MAILGUN_DOMAIN,
		mailgunApiKey: read("MAILGUN_API_KEY"),
		mailgunWebhookKey: read("MAILGUN_WEBHOOK_SIGNING_KEY"),
		signingSecret: read("NEWSLETTER_SIGNING_SECRET"),
		cronSecret: read("NEWSLETTER_CRON_SECRET"),
	}
}
