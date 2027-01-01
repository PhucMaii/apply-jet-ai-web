import { callRpc, type ServiceClient } from "./client.ts"
import { type Campaign, NEWSLETTER, type NewsletterConfig } from "./config.ts"
import { canEmail, sendConfirmation } from "./confirmation.ts"
import { findInterest } from "./interest.ts"
import { buildContent, removeClosedJobs } from "./issue.ts"
import { SEND_OUTCOME, sendEmail } from "./mailgun.ts"
import { prepareJob, type RawJob } from "./prepare.ts"
import { type Issue, sendPreview } from "./preview.ts"
import {
	getNextPreviewIssue,
	getPersonalWindow,
	getScheduleStep,
	isReviewTimeOver,
	PHASE,
} from "./schedule.ts"
import { renderEmail } from "./templates.ts"
import { LINK_ACTION, signLink } from "./tokens.ts"
import {
	type IssueContent,
	type PreparedJob,
	type Reader,
	SKIP_REASON,
} from "./types.ts"

/** Reading descriptions is slow, so each scheduled run handles a few. */
const JOBS_PER_RUN = 25
/** One preview click stays small, because the function has a short CPU limit. */
const KICKSTART_JOBS = 10
const READERS_PER_RUN = 100
const CONFIRMATIONS_PER_RUN = 25
const EMAILS_PER_CLAIM = 20
const EMAILS_AT_ONCE = 5
const SEND_BUDGET_MS = 90_000

const MODE = { test: "test", live: "live" } as const
const ISSUE_COLUMNS = "id, campaign, send_date, mode, status, preview_sent_at"

export interface RunContext {
	supabase: ServiceClient
	config: NewsletterConfig
	now: Date
	fetchImpl?: typeof fetch
}

type Context = Required<RunContext>

/** One tick of the schedule. Safe to run again at any point. */
export async function runNewsletter(input: RunContext): Promise<string> {
	const context: Context = { fetchImpl: fetch, ...input }
	const { config, now } = context
	const { phase, campaign, sendDate } = getScheduleStep(now)
	if (phase === PHASE.idle || !campaign) return "idle"
	if (!config.testEmail) throw new Error("NEWSLETTER_TEST_EMAIL is missing")

	await sendWaitingConfirmations(context)
	if (phase === PHASE.prepare) {
		return `prepared ${await prepareJobs(context, sendDate)}`
	}

	const issue = await getIssue(context, campaign, sendDate, phase === PHASE.build)
	if (!issue) return "no issue"
	if (issue.status === "building") return await buildIssue(context, issue)
	const isSendable = issue.status === "ready" || issue.status === "sending"
	return phase === PHASE.send && isSendable
		? await sendIssue(context, issue)
		: issue.status
}

async function prepareJobs(
	{ supabase }: Context,
	sendDate: string,
	limit = JOBS_PER_RUN,
): Promise<number> {
	const { since, until } = getPersonalWindow(sendDate)
	const { error: deleteError } = await supabase
		.from("newsletter_jobs")
		.delete()
		.lt("listed_at", since.toISOString())
	if (deleteError) throw deleteError

	const jobs = await callRpc<RawJob[]>(supabase, "newsletter_unprepared_jobs", {
		p_since: since.toISOString(),
		p_until: until.toISOString(),
		p_limit: limit,
	})
	if (jobs.length === 0) return 0
	const { error } = await supabase.from("newsletter_jobs").upsert(
		jobs.map((job) => ({
			job_id: job.id,
			listed_at: job.listed_at,
			facts: prepareJob(job),
		})),
		{ onConflict: "job_id", ignoreDuplicates: true },
	)
	if (error) throw error
	return jobs.length
}

async function getIssue(
	{ supabase, config }: Context,
	campaign: Campaign,
	sendDate: string,
	canCreate: boolean,
): Promise<Issue | null> {
	const key = {
		campaign,
		send_date: sendDate,
		mode: config.isLive ? MODE.live : MODE.test,
	}
	if (canCreate) {
		const { error } = await supabase.from("newsletter_issues").upsert(key, {
			onConflict: "campaign,send_date,mode",
			ignoreDuplicates: true,
		})
		if (error) throw error
	}
	const { data, error } = await supabase
		.from("newsletter_issues")
		.select(ISSUE_COLUMNS)
		.match(key)
		.maybeSingle()
	if (error) throw error
	return data as Issue | null
}

/** Changes an issue only if nobody stopped it in the meantime. */
async function updateIssue(
	{ supabase }: Context,
	issue: Issue,
	changes: Record<string, unknown>,
): Promise<boolean> {
	const { data, error } = await supabase
		.from("newsletter_issues")
		.update({ ...changes, updated_at: new Date().toISOString() })
		.eq("id", issue.id)
		.eq("status", issue.status)
		.select("id")
	if (error) throw error
	return data.length > 0
}

interface AudienceRow {
	user_id: string
	email: string
	first_name: string | null
	target_role: string | null
	summary: string | null
	city: string | null
	skills: string[]
	signals: Reader["signals"]
	recent_job_ids: number[]
	previous_skill: string | null
}

function mapAudienceRow(row: AudienceRow): Reader {
	return {
		userId: row.user_id,
		email: row.email,
		firstName: row.first_name,
		targetRole: row.target_role,
		summary: row.summary,
		city: row.city,
		skills: row.skills,
		signals: row.signals,
		recentJobIds: row.recent_job_ids,
		previousSkill: row.previous_skill,
	}
}

async function getReaders(
	{ supabase, config }: Context,
	issue: Issue,
): Promise<Reader[]> {
	const rows = await callRpc<AudienceRow[]>(supabase, "newsletter_audience", {
		p_issue_id: issue.id,
		p_test_email: config.testEmail,
		p_interest_days: NEWSLETTER.interestDays,
		p_repeat_days: NEWSLETTER.repeatJobDays,
		p_limit: READERS_PER_RUN,
	})
	return rows.map(mapAudienceRow)
}

/** Lets a test run when the test address has no ApplyJet account. */
async function addTestReader(
	context: Context,
	issue: Issue,
	readers: Reader[],
): Promise<Reader[]> {
	if (issue.mode === MODE.live || readers.length > 0) return readers
	const { count, error } = await context.supabase
		.from("newsletter_deliveries")
		.select("id", { count: "exact", head: true })
		.eq("issue_id", issue.id)
	if (error) throw error
	if ((count ?? 0) > 0) return readers
	return [{
		userId: null,
		email: context.config.testEmail.toLowerCase(),
		firstName: null,
		targetRole: null,
		summary: null,
		city: null,
		skills: [],
		signals: [],
		recentJobIds: [],
		previousSkill: null,
	}]
}

function toDelivery(
	issue: Issue,
	reader: Reader,
	jobs: readonly PreparedJob[],
) {
	const { content, skipReason } = buildContent(
		issue.campaign,
		reader,
		jobs,
		issue.send_date,
	)
	return {
		issue_id: issue.id,
		user_id: reader.userId,
		recipient: reader.email.toLowerCase(),
		first_name: reader.firstName,
		source: findInterest(reader).source,
		content,
		job_ids: content?.jobs.map(({ id }) => id) ?? [],
		skill: content && "skill" in content ? content.skill.name : null,
		status: content ? "ready" : "skipped",
		skip_reason: skipReason,
	}
}

async function buildIssue(
	context: Context,
	issue: Issue,
	jobLimit = JOBS_PER_RUN,
): Promise<string> {
	const { supabase, config, now, fetchImpl } = context
	const preparedCount = await prepareJobs(context, issue.send_date, jobLimit)
	if (preparedCount === jobLimit) return "still preparing"

	const window = getPersonalWindow(issue.send_date)
	const jobs = await callRpc<PreparedJob[]>(supabase, "newsletter_job_pool", {
		p_since: window.since.toISOString(),
		p_until: window.until.toISOString(),
	})
	const readers = await getReaders(context, issue)
	const audience = await addTestReader(context, issue, readers)
	if (audience.length > 0) {
		const { error } = await supabase.from("newsletter_deliveries").upsert(
			audience.map((reader) => toDelivery(issue, reader, jobs)),
			{ onConflict: "issue_id,recipient", ignoreDuplicates: true },
		)
		if (error) throw error
	}
	if (readers.length === READERS_PER_RUN) return "still building"

	await sendPreview(supabase, config, issue, jobs, now, fetchImpl)
	const { count, error } = await supabase
		.from("newsletter_deliveries")
		.select("id", { count: "exact", head: true })
		.eq("issue_id", issue.id)
		.eq("status", "ready")
	if (error) throw error
	const changes = count
		? { status: "ready", error: null }
		: { status: "skipped", skip_reason: await getSkipReason(context, issue) }
	await updateIssue(context, issue, {
		...changes,
		preview_sent_at: now.toISOString(),
	})
	return changes.status
}

/** Why nobody gets this issue, taken from the first person skipped. */
async function getSkipReason(
	{ supabase }: Context,
	issue: Issue,
): Promise<string> {
	const { data, error } = await supabase
		.from("newsletter_deliveries")
		.select("skip_reason")
		.eq("issue_id", issue.id)
		.limit(1)
		.maybeSingle()
	if (error) throw error
	return data?.skip_reason ?? SKIP_REASON.noReaders
}

function getBlockingProblem(
	config: NewsletterConfig,
	issue: Issue,
): string | null {
	if (!config.mailingAddress) return "NEWSLETTER_MAILING_ADDRESS is missing"
	return issue.mode === MODE.live && !config.isLive
		? "Live sending is switched off"
		: null
}

async function sendIssue(context: Context, issue: Issue): Promise<string> {
	const { supabase, config, now } = context
	if (!issue.preview_sent_at || !isReviewTimeOver(issue.preview_sent_at, now)) {
		return "waiting for the preview to be read"
	}
	const problem = getBlockingProblem(config, issue)
	if (problem) {
		await updateIssue(context, issue, { status: "failed", error: problem })
		return problem
	}
	if (
		issue.status === "ready" &&
		!await updateIssue(context, issue, { status: "sending" })
	) {
		return "stopped"
	}

	const deadline = Date.now() + SEND_BUDGET_MS
	let canContinue = true
	while (canContinue && Date.now() < deadline) {
		const deliveries = await callRpc<Delivery[]>(
			supabase,
			"newsletter_claim_deliveries",
			{ p_issue_id: issue.id, p_limit: EMAILS_PER_CLAIM },
		)
		if (deliveries.length === 0) break
		canContinue = await sendDeliveries(context, issue, deliveries)
	}
	return await callRpc<string>(supabase, "newsletter_update_totals", {
		p_issue_id: issue.id,
	})
}

interface Delivery {
	id: string
	user_id: string | null
	recipient: string
	first_name: string | null
	content: IssueContent
	job_ids: number[]
}

async function getOpenJobIds(
	supabase: ServiceClient,
	deliveries: readonly Delivery[],
): Promise<Set<number>> {
	const ids = [...new Set(deliveries.flatMap(({ job_ids }) => job_ids))]
	if (ids.length === 0) return new Set()
	const { data, error } = await supabase
		.from("jobs")
		.select("id")
		.in("id", ids)
		.eq("is_active", true)
	if (error) throw error
	return new Set(data.map(({ id }) => id))
}

/** Returns false when Mailgun asked us to slow down. */
async function sendDeliveries(
	context: Context,
	issue: Issue,
	deliveries: readonly Delivery[],
): Promise<boolean> {
	let openJobIds: Set<number>
	try {
		openJobIds = await getOpenJobIds(context.supabase, deliveries)
	} catch (error) {
		// Nothing was sent yet, so these can go back in the queue.
		await Promise.all(
			deliveries.map(({ id }) => updateDelivery(context, id, { status: "ready" })),
		)
		throw error
	}
	let canContinue = true
	for (let start = 0; start < deliveries.length; start += EMAILS_AT_ONCE) {
		const group = deliveries.slice(start, start + EMAILS_AT_ONCE)
		const results = await Promise.all(
			group.map((delivery) =>
				canContinue
					? sendDelivery(context, issue, delivery, openJobIds)
					: updateDelivery(context, delivery.id, { status: "ready" })
						.then(() => false)
			),
		)
		canContinue = canContinue && results.every(Boolean)
	}
	return canContinue
}

async function updateDelivery(
	{ supabase }: Context,
	id: string,
	changes: Record<string, unknown>,
): Promise<void> {
	const { error } = await supabase
		.from("newsletter_deliveries")
		.update(changes)
		.eq("id", id)
	if (error) throw error
}

async function sendDelivery(
	context: Context,
	issue: Issue,
	delivery: Delivery,
	openJobIds: ReadonlySet<number>,
): Promise<boolean> {
	const { config, now, fetchImpl } = context
	const { content, skipReason } = removeClosedJobs(delivery.content, openJobIds)
	if (!content) {
		await updateDelivery(context, delivery.id, {
			status: "skipped",
			skip_reason: skipReason,
		})
		return true
	}

	const [unsubscribeToken, feedbackToken] = await Promise.all([
		signLink(
			{ action: LINK_ACTION.unsubscribe, id: delivery.user_id ?? "" },
			config.signingSecret,
		),
		signLink(
			{ action: LINK_ACTION.feedback, id: delivery.id },
			config.signingSecret,
		),
	])
	const email = renderEmail({
		content,
		campaign: issue.campaign,
		sendDate: issue.send_date,
		firstName: delivery.first_name,
		links: {
			unsubscribe:
				`${config.siteOrigin}/newsletter/unsubscribe?token=${unsubscribeToken}`,
			feedback: `${config.siteOrigin}/newsletter/feedback?token=${feedbackToken}`,
		},
		config,
		checkedAt: now,
	})
	const result = await sendEmail(
		{
			...email,
			// Test issues can only ever reach the test address.
			to: issue.mode === MODE.live ? delivery.recipient : config.testEmail,
			tag: `newsletter-${issue.campaign}`,
			unsubscribeUrl:
				`${config.functionsUrl}/newsletter-link?token=${unsubscribeToken}`,
		},
		config,
		fetchImpl,
	)
	if (result.outcome === SEND_OUTCOME.retry) {
		await updateDelivery(context, delivery.id, {
			status: "ready",
			error: result.error,
		})
		return false
	}
	await updateDelivery(context, delivery.id, {
		status: result.outcome,
		error: result.error,
		mailgun_id: result.messageId,
		sent_at: result.outcome === SEND_OUTCOME.sent
			? new Date().toISOString()
			: null,
		job_ids: content.jobs.map(({ id }) => id),
	})
	return true
}

/** People who said yes while only the test address could receive email. */
async function sendWaitingConfirmations(context: Context): Promise<void> {
	const { supabase, config, fetchImpl } = context
	if (!config.isLive || !config.mailingAddress) return
	const { data, error } = await supabase
		.from("newsletter_subscribers")
		.select("user_id")
		.eq("status", "pending")
		.is("confirm_sent_at", null)
		.limit(CONFIRMATIONS_PER_RUN)
	if (error) throw error
	for (const { user_id: userId } of data) {
		const { data: account } = await supabase.auth.admin.getUserById(userId)
		const email = account.user?.email
		if (email && canEmail(config, email)) {
			await sendConfirmation(supabase, config, { userId, email }, fetchImpl)
		}
	}
}

export const KICKSTART_STATUS = {
	preparing: "preparing",
	previewSent: "preview-sent",
	stopped: "stopped",
} as const

export interface KickstartResult {
	campaign: Campaign
	sendDate: string
	status: (typeof KICKSTART_STATUS)[keyof typeof KICKSTART_STATUS]
	issueStatus: string | null
	preparedNow: number
}

/**
 * Builds the next test issue and emails the preview. Never sends the issue,
 * and never turns live sending on.
 */
export async function kickstartPreview(
	input: RunContext,
): Promise<KickstartResult> {
	const config = { ...input.config, isLive: false }
	if (!config.testEmail) throw new Error("NEWSLETTER_TEST_EMAIL is missing")

	const context: Context = { fetchImpl: fetch, ...input, config }
	const { campaign, sendDate } = getNextPreviewIssue(context.now)
	const preparedNow = await prepareJobs(context, sendDate, KICKSTART_JOBS)
	if (preparedNow === KICKSTART_JOBS) {
		return {
			campaign,
			sendDate,
			status: KICKSTART_STATUS.preparing,
			issueStatus: null,
			preparedNow,
		}
	}

	const issue = await getIssue(context, campaign, sendDate, true)
	if (!issue) throw new Error("Could not create the preview issue")
	if (issue.status === "stopped") {
		return {
			campaign,
			sendDate,
			status: KICKSTART_STATUS.stopped,
			issueStatus: issue.status,
			preparedNow,
		}
	}

	if (issue.status === "building") {
		const built = await buildIssue(context, issue, KICKSTART_JOBS)
		if (built === "still preparing" || built === "still building") {
			return {
				campaign,
				sendDate,
				status: KICKSTART_STATUS.preparing,
				issueStatus: issue.status,
				preparedNow,
			}
		}
		return {
			campaign,
			sendDate,
			status: KICKSTART_STATUS.previewSent,
			issueStatus: built,
			preparedNow,
		}
	}

	const window = getPersonalWindow(sendDate)
	const jobs = await callRpc<PreparedJob[]>(
		context.supabase,
		"newsletter_job_pool",
		{
			p_since: window.since.toISOString(),
			p_until: window.until.toISOString(),
		},
	)
	await sendPreview(
		context.supabase,
		config,
		issue,
		jobs,
		context.now,
		context.fetchImpl,
	)
	return {
		campaign,
		sendDate,
		status: KICKSTART_STATUS.previewSent,
		issueStatus: issue.status,
		preparedNow,
	}
}
