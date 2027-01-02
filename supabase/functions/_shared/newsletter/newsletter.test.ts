import assert from "node:assert/strict"
import { CAMPAIGN, NEWSLETTER, readNewsletterConfig } from "./config.ts"
import { findInterest, findTitleRoleKey, INTEREST_SOURCE } from "./interest.ts"
import { buildContent, removeClosedJobs } from "./issue.ts"
import { getSuppression, isMailgunSignature, sendEmail } from "./mailgun.ts"
import {
	getGeneralWindow,
	getNextPreviewIssue,
	getPersonalWindow,
	getScheduleStep,
	isReviewTimeOver,
	PHASE,
} from "./schedule.ts"
import { renderEmail } from "./templates.ts"
import { LINK_ACTION, LINK_ERROR, readLink, signLink } from "./tokens.ts"
import {
	CONTENT_KIND,
	type IssueContent,
	type PreparedJob,
	type Reader,
	SKIP_REASON,
} from "./types.ts"

const MONDAY = "2027-01-04"
const FRIDAY = "2027-01-08"
const SECRET = "a-test-secret-that-is-long-enough-to-pass"

let nextId = 1
function makeJob(changes: Partial<PreparedJob> = {}): PreparedJob {
	const id = nextId++
	return {
		id,
		title: "Junior Software Developer",
		company: `Company ${id}`,
		companyKey: `company${id}`,
		roleKey: findTitleRoleKey(changes.title ?? "Developer"),
		city: "Toronto",
		isRemote: false,
		skills: ["Python"],
		minYears: 1,
		isJunior: true,
		isSuitable: true,
		asksForDeepExperience: false,
		hasDescription: true,
		listedAt: "2026-12-30T18:00:00Z",
		isOpen: true,
		...changes,
	}
}

const makeJobs = (count: number, changes: Partial<PreparedJob> = {}) =>
	Array.from({ length: count }, () => makeJob(changes))

function makeReader(changes: Partial<Reader> = {}): Reader {
	return {
		userId: "user-1",
		email: "reader@example.com",
		firstName: "Ana",
		targetRole: null,
		summary: null,
		city: null,
		skills: [],
		signals: [],
		recentJobIds: [],
		previousSkill: null,
		...changes,
	}
}

const search = (title: string, searchLocation: string | null = null) => ({
	title,
	searchLocation,
})

function getContent(result: ReturnType<typeof buildContent>): IssueContent {
	assert.ok(result.content, `skipped: ${result.skipReason}`)
	return result.content
}

function render(content: IssueContent) {
	const isMonday = content.kind.startsWith(CAMPAIGN.monday)
	return renderEmail({
		content,
		campaign: isMonday ? CAMPAIGN.monday : CAMPAIGN.friday,
		sendDate: isMonday ? MONDAY : FRIDAY,
		firstName: null,
		links: {
			unsubscribe: "https://www.applyjetai.com/newsletter/unsubscribe?token=t",
			feedback: "https://www.applyjetai.com/newsletter/feedback?token=t",
		},
		config: {
			siteOrigin: "https://www.applyjetai.com",
			scoreUrl: "https://www.applyjetai.com/resume-score",
			mailingAddress: "PO Box 1, Vancouver BC",
		},
		checkedAt: new Date("2027-01-04T16:00:00Z"),
	})
}

// Whose interests are used

Deno.test("searches and clicks win over the target role from two signals", () => {
	const reader = makeReader({
		targetRole: "Accountant",
		signals: [
			search("software developer", "Vancouver, BC"),
			search("Junior Backend Developer"),
		],
	})
	const interest = findInterest(reader)
	assert.equal(interest.source, INTEREST_SOURCE.activity)
	assert.equal(interest.role?.id, "software")
	assert.equal(interest.city, "Vancouver")

	const oneClick = findInterest({ ...reader, signals: [reader.signals[0]] })
	assert.equal(oneClick.source, INTEREST_SOURCE.targetRole)
	assert.equal(oneClick.role?.id, "finance")
})

Deno.test("without activity: target role, then summary, then general", () => {
	const summary = "Marketing graduate who runs social media accounts."
	assert.equal(
		findInterest(makeReader({ targetRole: "Registered Nurse", summary })).role
			?.label,
		"registered nurse",
	)
	const fromSummary = findInterest(makeReader({ summary }))
	assert.equal(fromSummary.source, INTEREST_SOURCE.summary)
	assert.equal(fromSummary.role?.id, "marketing")
	assert.equal(findInterest(makeReader()).source, INTEREST_SOURCE.general)
	assert.equal(
		findInterest(makeReader({ summary: "Developer moving into marketing." }))
			.source,
		INTEREST_SOURCE.general,
	)
})

Deno.test("a title is judged by the job itself, not by what follows it", () => {
	assert.equal(findTitleRoleKey("Product Designer - Communications"), "design")
	assert.equal(findTitleRoleKey("Document Controller"), "operations")
	assert.equal(findTitleRoleKey("Marketing Data Analyst"), "data")
	assert.equal(findTitleRoleKey("Registered Nurse"), null)
})

// Monday

Deno.test("the best match fits the reader's role, city and skills", () => {
	const best = makeJob({ skills: ["React", "Python"], city: "Vancouver" })
	const content = getContent(buildContent(
		CAMPAIGN.monday,
		makeReader({
			targetRole: "Software developer",
			city: "Vancouver",
			skills: ["reactjs"],
		}),
		[
			...makeJobs(4),
			best,
			makeJob({ title: "Senior Software Developer" }),
			makeJob({ minYears: 5 }),
			makeJob({ title: "Sales Associate" }),
			makeJob({ isOpen: false }),
		],
		MONDAY,
	))
	assert.equal(content.kind, CONTENT_KIND.mondayPersonal)
	assert.equal(content.jobs.length, NEWSLETTER.maxJobs)
	assert.equal(content.jobs[0].id, best.id)
	assert.deepEqual(content.jobs[0].knownSkills, ["React"])
	const email = render(content)
	assert.equal(email.subject, "5 software jobs that fit you")
	assert.match(email.text, /Hi there,/)
	assert.match(email.text, /It mentions Python, which isn't on your resume/)
})

Deno.test("Monday is skipped with fewer than 3 jobs", () => {
	for (const reader of [makeReader(), makeReader({ targetRole: "Developer" })]) {
		assert.equal(
			buildContent(CAMPAIGN.monday, reader, makeJobs(2), MONDAY).skipReason,
			SKIP_REASON.tooFewJobs,
		)
		assert.ok(
			buildContent(CAMPAIGN.monday, reader, makeJobs(3), MONDAY).content,
		)
	}
})

Deno.test("one job per company, and no job from the last 4 weeks", () => {
	const jobs = makeJobs(4)
	const sameCompany = makeJobs(3, { companyKey: "same" })
	const content = getContent(buildContent(
		CAMPAIGN.monday,
		makeReader({ recentJobIds: [jobs[0].id] }),
		[...jobs, ...sameCompany],
		MONDAY,
	))
	const ids = content.jobs.map(({ id }) => id)
	assert.equal(ids.length, 4)
	assert.equal(ids.includes(jobs[0].id), false)
	assert.equal(sameCompany.filter(({ id }) => ids.includes(id)).length, 1)
})

Deno.test("a job that closes after the preview is removed", () => {
	const content = getContent(
		buildContent(CAMPAIGN.monday, makeReader(), makeJobs(4), MONDAY),
	)
	const openIds = content.jobs.map(({ id }) => id)
	const updated = removeClosedJobs(content, new Set(openIds.slice(1)))
	assert.equal(
		render(getContent(updated)).subject,
		"3 new junior jobs in Canada",
	)
	assert.equal(
		removeClosedJobs(content, new Set(openIds.slice(2))).skipReason,
		SKIP_REASON.tooFewJobs,
	)
})

// Friday

Deno.test("Friday is skipped with fewer than 5 postings", () => {
	for (const reader of [makeReader(), makeReader({ targetRole: "Developer" })]) {
		assert.equal(
			buildContent(CAMPAIGN.friday, reader, makeJobs(4), FRIDAY).skipReason,
			SKIP_REASON.tooFewPostings,
		)
		assert.ok(
			buildContent(CAMPAIGN.friday, reader, makeJobs(5), FRIDAY).content,
		)
	}
})

Deno.test("postings without a description are not counted as checked", () => {
	const jobs = [...makeJobs(4), ...makeJobs(3, { hasDescription: false })]
	assert.equal(
		buildContent(CAMPAIGN.friday, makeReader(), jobs, FRIDAY).skipReason,
		SKIP_REASON.tooFewPostings,
	)
})

Deno.test("the same top skill is not featured twice in a row", () => {
	const jobs = [
		...makeJobs(4, { skills: ["Python", "SQL"] }),
		...makeJobs(2, { skills: ["Python", "Excel"] }),
	]
	const first = getContent(
		buildContent(CAMPAIGN.friday, makeReader(), jobs, FRIDAY),
	)
	assert.match(render(first).text, /asked for most last week:\n\nPython\nFound in 100%/)

	const second = getContent(buildContent(
		CAMPAIGN.friday,
		makeReader({ previousSkill: "Python" }),
		jobs,
		FRIDAY,
	))
	const email = render(second)
	assert.equal(email.subject, "Skill of the week: SQL")
	assert.match(email.text, /asked for often last week:\n\nSQL\nFound in 67%/)
	assert.match(email.text, /Next on the list: Excel\./)
	assert.equal(second.jobs.length, NEWSLETTER.maxSkillJobs)
})

Deno.test("Friday features a skill the reader has not saved", () => {
	const jobs = makeJobs(6, { skills: ["Python", "SQL"] })
	const targetRole = "Software developer"
	const known = render(getContent(buildContent(
		CAMPAIGN.friday,
		makeReader({ targetRole, skills: ["Python"] }),
		jobs,
		FRIDAY,
	)))
	assert.equal(known.subject, "SQL is missing from your resume")
	assert.match(known.text, /Python: 6 of 6 jobs/)

	// With nothing saved, nothing can be called missing.
	const unknown = render(getContent(
		buildContent(CAMPAIGN.friday, makeReader({ targetRole }), jobs, FRIDAY),
	))
	assert.equal(unknown.subject, "Software jobs keep asking for Python")
	assert.doesNotMatch(unknown.text, /missing|on your resume, /i)
})

// What the email contains

Deno.test("job data is escaped, and the brackets are printed as written", () => {
	const jobs = makeJobs(5, { title: "Junior <script>alert(1)</script> & Co" })
	const monday = render(
		getContent(buildContent(CAMPAIGN.monday, makeReader(), jobs, MONDAY)),
	)
	assert.equal(monday.html.includes("<script>"), false)
	assert.ok(monday.html.includes("&lt;script&gt;"))
	const friday = render(
		getContent(buildContent(CAMPAIGN.friday, makeReader(), jobs, FRIDAY)),
	)
	assert.ok(
		friday.text.includes(
			"\"Used Python to [what you did] for [class, job or project].\"",
		),
	)
	assert.ok(friday.text.includes("ApplyJet AI, PO Box 1, Vancouver BC"))
	assert.ok(
		friday.text.includes(
			"utm_source=newsletter&utm_medium=email&utm_campaign=friday&utm_content=2027-01-08",
		),
	)
})

Deno.test("email layout is wider and jobs are easy to open", () => {
	const jobs = makeJobs(5, { skills: ["Python", "SQL"] })
	const monday = render(
		getContent(buildContent(CAMPAIGN.monday, makeReader(), jobs, MONDAY)),
	)
	assert.ok(monday.html.includes("max-width:680px"))
	assert.equal(monday.html.includes("max-width:600px"), false)
	assert.ok(monday.html.includes("See the job"))
	assert.ok(monday.html.includes("border-radius:14px"))
	assert.ok(monday.html.includes("Are these the right jobs for you?") ||
		monday.html.includes("Want jobs picked for you instead?"))
})

// When things happen

Deno.test("8:00 a.m. in Vancouver is the sending time in January and July", () => {
	for (const day of ["2027-01-04", "2027-07-05"]) {
		const at = (time: string) => getScheduleStep(new Date(`${day}T${time}Z`))
		assert.equal(at("09:00").phase, PHASE.prepare)
		assert.equal(at("13:59").phase, PHASE.prepare)
		assert.equal(at("14:00").phase, PHASE.build)
		assert.equal(at("14:59").phase, PHASE.build)
		assert.equal(at("15:00").phase, PHASE.send)
		assert.equal(at("15:00").campaign, CAMPAIGN.monday)
		assert.equal(at("15:00").sendDate, day)
		assert.equal(at("19:00").phase, PHASE.idle)
	}
	const friday = getScheduleStep(new Date("2027-07-09T15:00:00Z"))
	assert.equal(friday.campaign, CAMPAIGN.friday)
	const tuesday = getScheduleStep(new Date("2027-01-05T15:00:00Z"))
	assert.equal(tuesday.phase, PHASE.idle)
})

Deno.test("a preview uses today on a send day, otherwise the next Monday or Friday", () => {
	assert.deepEqual(
		getNextPreviewIssue(new Date("2026-12-31T15:00:00Z")),
		{ campaign: CAMPAIGN.friday, sendDate: "2027-01-01" },
	)
	assert.deepEqual(
		getNextPreviewIssue(new Date("2027-01-01T15:00:00Z")),
		{ campaign: CAMPAIGN.friday, sendDate: "2027-01-01" },
	)
	assert.deepEqual(
		getNextPreviewIssue(new Date("2027-01-02T15:00:00Z")),
		{ campaign: CAMPAIGN.monday, sendDate: "2027-01-04" },
	)
	assert.deepEqual(
		getNextPreviewIssue(new Date("2027-01-04T15:00:00Z")),
		{ campaign: CAMPAIGN.monday, sendDate: "2027-01-04" },
	)
})

Deno.test("last week is the last full Monday to Sunday in Vancouver", () => {
	for (const day of [MONDAY, FRIDAY]) {
		const { since, until } = getGeneralWindow(day)
		assert.equal(since.toISOString(), "2026-12-28T07:00:00.000Z")
		assert.equal(until.toISOString(), "2027-01-04T07:00:00.000Z")
		assert.equal(
			getPersonalWindow(day).since.toISOString(),
			"2026-12-21T07:00:00.000Z",
		)
	}
})

Deno.test("a late preview still leaves 30 minutes to stop the send", () => {
	const previewSentAt = "2027-01-04T14:50:00Z"
	const isOver = (time: string) =>
		isReviewTimeOver(previewSentAt, new Date(`2027-01-04T${time}:00Z`))
	assert.equal(isOver("15:00"), false)
	assert.equal(isOver("15:20"), true)
})

// Safety

Deno.test("live sending is off unless it is switched on by name", () => {
	const read = (value?: string) => readNewsletterConfig(() => value).isLive
	assert.equal(read(undefined), false)
	assert.equal(read("1"), false)
	assert.equal(read("true"), true)
})

Deno.test("the newsletter sends from the real ApplyJet Mailgun domain", () => {
	const config = readNewsletterConfig((name) =>
		name === "MAILGUN_DOMAIN" ? "sandbox.mailgun.org" : undefined
	)
	assert.equal(config.mailgunDomain, "mg.applyjetai.com")
})

Deno.test("links cannot be changed, and stop links expire", async () => {
	const now = new Date("2027-01-04T15:00:00Z")
	const claims = {
		action: LINK_ACTION.stop,
		id: "issue-1",
		expiresAt: now.getTime() + 1,
	}
	const token = await signLink(claims, SECRET)
	assert.deepEqual((await readLink(token, SECRET, now)).claims, claims)
	assert.equal(
		(await readLink(token, SECRET, new Date(now.getTime() + 1))).error,
		LINK_ERROR.expired,
	)
	const [, signature] = token.split(".")
	const forged = `${btoa(JSON.stringify({ ...claims, id: "issue-2" }))}.${signature}`
	for (const bad of [forged, "", "a.b.c", "%%%", `${token}x`]) {
		assert.equal((await readLink(bad, SECRET, now)).error, LINK_ERROR.invalid)
	}
	await assert.rejects(signLink(claims, ""))
})

Deno.test("an unclear answer from Mailgun is never treated as safe to retry", async () => {
	const config = readNewsletterConfig(() => "x")
	const email = { to: "a@b.c", subject: "s", html: "h", text: "t", tag: "monday" }
	const outcome = async (answer: () => Promise<Response>) =>
		(await sendEmail(email, config, answer as typeof fetch)).outcome
	const reply = (status: number) => () =>
		Promise.resolve(new Response("{}", { status }))
	assert.equal(await outcome(reply(200)), "sent")
	assert.equal(await outcome(reply(400)), "failed")
	assert.equal(await outcome(reply(429)), "retry")
	assert.equal(await outcome(reply(502)), "unknown")
	assert.equal(
		await outcome(() => Promise.reject(new Error("timed out"))),
		"unknown",
	)
})

Deno.test("every email carries one-click unsubscribe headers", async () => {
	let form = new FormData()
	await sendEmail(
		{
			to: "a@b.c", subject: "s", html: "h", text: "t", tag: "monday",
			unsubscribeUrl: "https://example.com/u",
		},
		readNewsletterConfig(() => "x"),
		((_url: string, init: RequestInit) => {
			form = init.body as FormData
			return Promise.resolve(new Response("{}"))
		}) as typeof fetch,
	)
	assert.equal(form.get("h:List-Unsubscribe"), "<https://example.com/u>")
	assert.equal(
		form.get("h:List-Unsubscribe-Post"),
		"List-Unsubscribe=One-Click",
	)
})

Deno.test("only real hard bounces and complaints stop an address", async () => {
	assert.equal(getSuppression("failed", "permanent"), "bounced")
	assert.equal(getSuppression("failed", "temporary"), null)
	assert.equal(getSuppression("complained", undefined), "complained")
	assert.equal(getSuppression("delivered", undefined), null)

	const key = await crypto.subtle.importKey(
		"raw", new TextEncoder().encode("key"),
		{ name: "HMAC", hash: "SHA-256" }, false, ["sign"],
	)
	const bytes = new Uint8Array(
		await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("1abc")),
	)
	const signature = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")
	const signed = { timestamp: "1", token: "abc", signature }
	assert.equal(await isMailgunSignature(signed, "key"), true)
	assert.equal(await isMailgunSignature({ ...signed, timestamp: "2" }, "key"), false)
	assert.equal(await isMailgunSignature(signed, ""), false)
})
