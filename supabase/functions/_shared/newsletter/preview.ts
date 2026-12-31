import { callRpc, type ServiceClient } from "./client.ts"
import type { Campaign, NewsletterConfig } from "./config.ts"
import { buildContent } from "./issue.ts"
import { SEND_OUTCOME, sendEmail } from "./mailgun.ts"
import { getStopLinkExpiry } from "./schedule.ts"
import { escapeHtml, renderActionEmail, renderEmail } from "./templates.ts"
import { LINK_ACTION, signLink } from "./tokens.ts"
import type { IssueContent, PreparedJob, Reader } from "./types.ts"

const MAX_SAMPLES = 3
const SAMPLE_POOL = 50
const GENERAL_SOURCE = "general"

export interface Issue {
	id: string
	campaign: Campaign
	send_date: string
	mode: "test" | "live"
	status: string
	preview_sent_at: string | null
}

interface Sample {
	source: string
	content: IssueContent
}

const GENERAL_READER: Reader = {
	userId: null,
	email: "",
	firstName: null,
	targetRole: null,
	summary: null,
	city: null,
	skills: [],
	signals: [],
	recentJobIds: [],
	previousSkill: null,
}

/** One email per way of choosing content, without names or addresses. */
async function getSamples(
	supabase: ServiceClient,
	issue: Issue,
	jobs: readonly PreparedJob[],
): Promise<Sample[]> {
	const { data, error } = await supabase
		.from("newsletter_deliveries")
		.select("source, content")
		.eq("issue_id", issue.id)
		.eq("status", "ready")
		.limit(SAMPLE_POOL)
	if (error) throw error
	const bySource = new Map(
		(data as Sample[]).map((sample) => [sample.source, sample]),
	)
	if (!bySource.has(GENERAL_SOURCE)) {
		const { content } = buildContent(
			issue.campaign,
			GENERAL_READER,
			jobs,
			issue.send_date,
		)
		if (content) bySource.set(GENERAL_SOURCE, { source: GENERAL_SOURCE, content })
	}
	return [...bySource.values()].slice(0, MAX_SAMPLES)
}

interface Totals {
	ready_count: number
	skipped_count: number
}

async function getTotals(
	supabase: ServiceClient,
	issueId: string,
): Promise<Totals> {
	await callRpc(supabase, "newsletter_update_totals", { p_issue_id: issueId })
	const { data, error } = await supabase
		.from("newsletter_issues")
		.select("ready_count, skipped_count")
		.eq("id", issueId)
		.single()
	if (error) throw error
	return data
}

/** Emails the owner what is about to go out, with a link that can stop it. */
export async function sendPreview(
	supabase: ServiceClient,
	config: NewsletterConfig,
	issue: Issue,
	jobs: readonly PreparedJob[],
	now: Date,
	fetchImpl: typeof fetch,
): Promise<void> {
	const [samples, totals] = await Promise.all([
		getSamples(supabase, issue, jobs),
		getTotals(supabase, issue.id),
	])
	const token = await signLink(
		{
			action: LINK_ACTION.stop,
			id: issue.id,
			expiresAt: getStopLinkExpiry(issue.send_date),
		},
		config.signingSecret,
	)
	const facts = [
		issue.mode === "live"
			? "LIVE: this goes to real subscribers."
			: `Test mode: this goes only to ${config.testEmail}.`,
		`Will be sent: ${totals.ready_count}`,
		`Skipped, nothing worth sending: ${totals.skipped_count}`,
		...(config.mailingAddress
			? []
			: ["BLOCKED: the mailing address is missing, so nothing will be sent."]),
	]
	const rendered = samples.map(({ source, content }) => ({
		source,
		email: renderEmail({
			content,
			campaign: issue.campaign,
			sendDate: issue.send_date,
			firstName: null,
			links: {
				unsubscribe: `${config.siteOrigin}/newsletter/unsubscribe`,
				feedback: null,
			},
			config,
			checkedAt: now,
		}),
	}))
	const subject =
		`Preview: ${issue.campaign === "monday" ? "Monday" : "Friday"} newsletter, ${issue.send_date}`

	const result = await sendEmail(
		{
			...renderActionEmail({
				subject,
				preview: `Goes out at 8:00 a.m. ${facts[1]}.`,
				bodyHtml: [
					`<p style="font-size:16px;line-height:1.7;">${facts.map(escapeHtml).join("<br>")}</p>`,
					...rendered.map(({ source, email }) =>
						`<div style="margin-top:32px;padding-top:20px;border-top:3px solid #1a1a2e;"><p style="font-size:14px;line-height:1.6;"><strong>Sample, chosen by: ${escapeHtml(source)}</strong><br>Subject: ${escapeHtml(email.subject)}<br>Preview: ${escapeHtml(email.preview)}</p>${email.bodyHtml}</div>`
					),
				].join(""),
				bodyText: [
					facts.join("\n"),
					...rendered.map(({ source, email }) =>
						`===== Sample, chosen by: ${source}\nSubject: ${email.subject}\n\n${email.text}`
					),
				].join("\n\n"),
				link: {
					label: "Stop this send",
					url: `${config.siteOrigin}/newsletter/stop?token=${token}`,
				},
				mailingAddress: config.mailingAddress || "(mailing address missing)",
			}),
			to: config.testEmail,
			tag: "newsletter-preview",
		},
		config,
		fetchImpl,
	)
	if (result.outcome !== SEND_OUTCOME.sent) {
		throw new Error(`Preview was not sent. ${result.error}`)
	}
}
