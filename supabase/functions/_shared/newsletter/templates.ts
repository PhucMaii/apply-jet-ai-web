import { type Campaign, NEWSLETTER, type NewsletterConfig } from "./config.ts"
import { INTEREST_SOURCE } from "./interest.ts"
import {
	formatFullDate,
	formatShortDate,
	getGeneralWindow,
	getLastDay,
	getPersonalWindow,
} from "./schedule.ts"
import {
	CONTENT_KIND,
	type FridayGeneralContent,
	type FridayPersonalContent,
	type IssueContent,
	type IssueJob,
	type MondayGeneralContent,
	type MondayPersonalContent,
	type PersonalBasis,
} from "./types.ts"

const COLOR = {
	ink: "#1a1a2e",
	muted: "#5c5c6b",
	primary: "#4f46e5",
	background: "#fafaf8",
	border: "#e8e6e1",
	highlight: "#f3f0e8",
	card: "#ffffff",
} as const
const FONT =
	"-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const DEFAULT_FIRST_NAME = "there"
const MAX_SKILLS_IN_MOVE = 2

const COPY = {
	seeJob: "See the job",
	founder: ["Bin", "Founder, ApplyJet AI"],
	score: "Score my resume free",
	bulletLead: "Put it in a bullet that shows where:",
	ownFacts: "Fill the brackets with your own facts.",
	notUsed:
		"Leave it off your resume. If you want these jobs, try one small project with it first.",
	consent: "You're getting this because you signed up for ApplyJet emails.",
} as const

const PERSONAL_REASON: Record<PersonalBasis["source"], string> = {
	[INTEREST_SOURCE.activity]: "your recent job activity on ApplyJet",
	[INTEREST_SOURCE.targetRole]: "the target role on your profile",
	[INTEREST_SOURCE.summary]: "the summary on your profile",
}

interface Link {
	label: string
	url: string
}

/** One piece of an email. Both versions are drawn from the same list. */
type Block =
	| { type: "text"; lines: string[] }
	| { type: "heading"; text: string }
	| { type: "highlight"; title: string; detail: string }
	| { type: "quote"; text: string }
	| { type: "job"; title: string; lines: string[]; url: string; isBest: boolean }
	| { type: "button"; link: Link }
	| { type: "question"; text: string; links: Link[] }

interface Draft {
	subject: string
	preview: string
	blocks: Block[]
	note: string
}

export interface EmailLinks {
	unsubscribe: string
	/** Null in previews, where there is no delivery to answer about. */
	feedback: string | null
}

export interface RenderInput {
	content: IssueContent
	campaign: Campaign
	sendDate: string
	firstName: string | null
	links: EmailLinks
	config: Pick<
		NewsletterConfig,
		"siteOrigin" | "scoreUrl" | "mailingAddress"
	>
	checkedAt: Date
}

export interface RenderedEmail {
	subject: string
	preview: string
	/** The message without the page around it, for showing inside a preview. */
	bodyHtml: string
	html: string
	text: string
}

export function escapeHtml(text: string): string {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll("\"", "&quot;")
		.replaceAll("'", "&#39;")
}

const text = (...lines: string[]): Block => ({ type: "text", lines })
const heading = (value: string): Block => ({ type: "heading", text: value })

function joinList(items: readonly string[]): string {
	return items.length < 2
		? items.join("")
		: `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}

function trackUrl(url: string, { campaign, sendDate }: RenderInput): string {
	const tracked = new URL(url)
	tracked.searchParams.set("utm_source", "newsletter")
	tracked.searchParams.set("utm_medium", "email")
	tracked.searchParams.set("utm_campaign", campaign)
	tracked.searchParams.set("utm_content", sendDate)
	return tracked.toString()
}

function siteUrl(path: string, input: RenderInput): string {
	return trackUrl(`${input.config.siteOrigin}${path}`, input)
}

function describeExperience(minYears: number | null): string {
	if (minYears === null) return "not stated"
	return minYears === 0 ? "0–1 years" : `${minYears}+ years`
}

function formatPosted(job: IssueJob): string {
	return `${job.city} | Posted ${formatShortDate(new Date(job.listedAt))}`
}

function personalJob(
	job: IssueJob,
	hasSkills: boolean,
	input: RenderInput,
	isBest = false,
): Block {
	const other = joinComma(job.otherSkills)
	return {
		type: "job",
		title: `${job.title}, ${job.company}`,
		lines: [
			formatPosted(job),
			`Experience: ${describeExperience(job.minYears)}`,
			job.knownSkills.length > 0
				? `On your resume: ${joinComma(job.knownSkills)}`
				: "",
			other ? `${hasSkills ? "Not on your resume" : "Skills"}: ${other}` : "",
		].filter(Boolean),
		url: siteUrl(`/jobs/${job.id}`, input),
		isBest,
	}
}

function joinComma(items: readonly string[]): string {
	return items.join(", ")
}

function generalJob(job: IssueJob, input: RenderInput, isShort: boolean): Block {
	const skills = joinComma(job.otherSkills)
	return {
		type: "job",
		title: `${job.title}, ${job.company}`,
		lines: isShort
			? [job.city]
			: [formatPosted(job), skills ? `Skills: ${skills}` : ""].filter(Boolean),
		url: siteUrl(`/jobs/${job.id}`, input),
		isBest: false,
	}
}

function signOff(farewell: string): Block {
	return text(farewell, ...COPY.founder)
}

function feedbackBlocks(question: string, input: RenderInput): Block[] {
	const change: Link = {
		label: "Change my role or city",
		url: siteUrl("/profile", input),
	}
	const { feedback } = input.links
	const answers: Link[] = feedback
		? [
			{ label: "Yes", url: `${feedback}&answer=yes` },
			{ label: "Not really", url: `${feedback}&answer=no` },
		]
		: []
	return [{ type: "question", text: question, links: [...answers, change] }]
}

/** General emails ask for a role, because that is what makes them personal. */
function setRoleBlock(input: RenderInput): Block {
	return {
		type: "question",
		text: "Want jobs picked for you instead?",
		links: [{ label: "Tell us your role and city", url: siteUrl("/profile", input) }],
	}
}

function describeBasis({ source, city, hasSkills }: PersonalBasis): string {
	const parts = [
		PERSONAL_REASON[source],
		...(hasSkills ? ["your saved skills"] : []),
	]
	const cityNote = city ? ` City: ${city}.` : ""
	return `Picked using ${joinList(parts)}.${cityNote}`
}

function describeMove(best: IssueJob, content: MondayPersonalContent): string {
	const start = `Start with ${best.company}. `
	if (!content.hasSkills) {
		const asked = best.otherSkills.slice(0, MAX_SKILLS_IN_MOVE)
		return start + (asked.length > 0
			? `It asks for ${joinList(asked)}. If you've used ${asked.length > 1 ? "them" : "it"}, check that your resume shows where.`
			: "Check that your resume shows the main things it asks for.")
	}
	const gap = content.wantedSkills.find((name) => best.otherSkills.includes(name))
	return start + (gap
		? `It mentions ${gap}, which isn't on your resume. If you've used it, add a line that shows where. If you haven't, leave it out.`
		: "Check that your resume shows where you used each skill it asks for.")
}

function draftPersonalMonday(
	content: MondayPersonalContent,
	input: RenderInput,
): Draft {
	const [best, ...others] = content.jobs
	const { roleLabel, hasSkills, city } = content
	const count = content.jobs.length
	const compared = [
		"role",
		...(city ? ["city"] : []),
		...(hasSkills ? ["skills"] : []),
	]
	return {
		subject: `${count} ${roleLabel} jobs that fit you`,
		preview: `Best match: ${best.title} at ${best.company}.`,
		blocks: [
			text(
				`We checked ${content.poolSize} ${roleLabel} jobs posted in Canada in the last two weeks. These ${count} are the closest to your ${joinList(compared)}, and none asks for more than ${NEWSLETTER.maxYearsExperience} years of experience.`,
			),
			heading("YOUR BEST MATCH"),
			personalJob(best, hasSkills, input, true),
			heading("ALSO WORTH A LOOK"),
			...others.map((job) => personalJob(job, hasSkills, input)),
			heading("YOUR MONDAY MOVE"),
			text(describeMove(best, content)),
			{ type: "button", link: { label: COPY.score, url: trackUrl(input.config.scoreUrl, input) } },
			signOff("See you Friday,"),
			...feedbackBlocks("Are these the right jobs for you?", input),
		],
		note: `${describeBasis(content)} Jobs checked ${formatFullDate(input.checkedAt)}.`,
	}
}

function draftGeneralMonday(
	content: MondayGeneralContent,
	input: RenderInput,
): Draft {
	const count = content.jobs.length
	const [first] = content.jobs
	return {
		subject: `${count} new junior jobs in Canada`,
		preview: `${first.title} at ${first.company}, and more.`,
		blocks: [
			text(`Here are ${count} junior jobs posted in Canada last week.`),
			...content.jobs.map((job) => generalJob(job, input, false)),
			...(content.cities.length > 0
				? [
					heading("WHERE THE JOBS ARE"),
					text(
						"New postings last week, all levels:",
						...content.cities.map(({ name, count }) => `${name}: ${count}`),
					),
				]
				: []),
			heading("YOUR MONDAY MOVE"),
			text(
				`Pick one job, not all ${count}. Check what your resume is missing, then fix that before you apply.`,
			),
			{ type: "button", link: { label: COPY.score, url: trackUrl(input.config.scoreUrl, input) } },
			signOff("See you Friday,"),
			setRoleBlock(input),
		],
		note: `Jobs checked ${formatFullDate(input.checkedAt)}. Some may close quickly.`,
	}
}

function skillAdviceBlocks(skill: string): Block[] {
	return [
		heading("HAVE YOU USED IT?"),
		text(COPY.bulletLead),
		{
			type: "quote",
			text: `"Used ${skill} to [what you did] for [class, job or project]."`,
		},
		text(COPY.ownFacts),
		heading("HAVEN'T USED IT?"),
		text(COPY.notUsed),
	]
}

function skillButton(skill: string, input: RenderInput): Block {
	return {
		type: "button",
		link: {
			label: `Check my resume for ${skill}`,
			url: trackUrl(input.config.scoreUrl, input),
		},
	}
}

function draftPersonalFriday(
	content: FridayPersonalContent,
	input: RenderInput,
): Draft {
	const { skill, postingCount, roleLabel, hasSkills, jobs } = content
	const window = getPersonalWindow(input.sendDate)
	return {
		subject: hasSkills
			? `${skill.name} is missing from your resume`
			: `${roleLabel[0].toUpperCase()}${roleLabel.slice(1)} jobs keep asking for ${skill.name}`,
		preview: `${skill.count} of ${postingCount} ${roleLabel} jobs asked for it.`,
		blocks: [
			text(
				hasSkills
					? `Of the skills not on your resume, ${roleLabel} jobs asked for this one most in the last two weeks:`
					: `A skill ${roleLabel} jobs asked for often in the last two weeks:`,
			),
			{
				type: "highlight",
				title: skill.name,
				detail: `In ${skill.count} of the ${postingCount} ${roleLabel} jobs we checked.`,
			},
			...(content.knownSkills.length > 0
				? [
					heading("ALREADY WORKING FOR YOU"),
					text(
						"On your resume, and in these jobs too:",
						...content.knownSkills.map(({ name, count }) =>
							`${name}: ${count} of ${postingCount} jobs`
						),
					),
				]
				: []),
			...skillAdviceBlocks(skill.name),
			...(jobs.length > 0
				? [
					heading(`JOBS ASKING FOR ${skill.name}`),
					...jobs.map((job) => personalJob(job, hasSkills, input)),
				]
				: []),
			skillButton(skill.name, input),
			signOff("Have a good weekend,"),
			...feedbackBlocks("Was this skill useful to you?", input),
		],
		note: `${describeBasis(content)} Based on ${postingCount} ${roleLabel} jobs, all levels, posted from ${formatFullDate(window.since)} to ${formatFullDate(getLastDay(window))}.`,
	}
}

function draftGeneralFriday(
	content: FridayGeneralContent,
	input: RenderInput,
): Draft {
	const { skill, postingCount, nextSkills, jobs } = content
	const window = getGeneralWindow(input.sendDate)
	const share = Math.round(100 * skill.count / postingCount)
	return {
		subject: `Skill of the week: ${skill.name}`,
		preview: "Is it easy to find on your resume?",
		blocks: [
			text(
				content.isRunnerUp
					? "A skill junior job posts asked for often last week:"
					: "The skill junior job posts asked for most last week:",
			),
			{
				type: "highlight",
				title: skill.name,
				detail: `Found in ${share}% of the postings we checked.`,
			},
			...(nextSkills.length > 0
				? [text(`Next on the list: ${joinList(nextSkills)}.`)]
				: []),
			...skillAdviceBlocks(skill.name),
			...(jobs.length > 0
				? [
					heading(`JOBS ASKING FOR ${skill.name}`),
					...jobs.map((job) => generalJob(job, input, true)),
				]
				: []),
			skillButton(skill.name, input),
			signOff("Have a good weekend,"),
			setRoleBlock(input),
		],
		note: `Based on ${postingCount} junior postings from ${formatFullDate(window.since)} to ${formatFullDate(getLastDay(window))}.`,
	}
}

function draftEmail(input: RenderInput): Draft {
	const { content } = input
	switch (content.kind) {
		case CONTENT_KIND.mondayPersonal:
			return draftPersonalMonday(content, input)
		case CONTENT_KIND.mondayGeneral:
			return draftGeneralMonday(content, input)
		case CONTENT_KIND.fridayPersonal:
			return draftPersonalFriday(content, input)
		case CONTENT_KIND.fridayGeneral:
			return draftGeneralFriday(content, input)
	}
}

const LINK_STYLE = `color:${COLOR.primary};font-weight:600;text-decoration:underline;`

function linkHtml({ label, url }: Link): string {
	return `<a href="${escapeHtml(url)}" style="${LINK_STYLE}">${escapeHtml(label)}</a>`
}

function blockToHtml(block: Block): string {
	switch (block.type) {
		case "text":
			return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${COLOR.ink};">${block.lines.map(escapeHtml).join("<br>")}</p>`
		case "heading":
			return `<h2 style="margin:28px 0 12px;font-size:13px;line-height:1.4;letter-spacing:.06em;color:${COLOR.muted};font-weight:700;">${escapeHtml(block.text)}</h2>`
		case "highlight":
			return `<div style="background:${COLOR.highlight};border-radius:12px;padding:20px;margin:0 0 20px;"><div style="font-size:28px;line-height:1.2;font-weight:700;color:${COLOR.ink};">${escapeHtml(block.title)}</div><div style="margin-top:6px;font-size:16px;line-height:1.5;color:${COLOR.ink};">${escapeHtml(block.detail)}</div></div>`
		case "quote":
			return `<div style="border-left:3px solid ${COLOR.primary};padding:4px 0 4px 14px;margin:0 0 16px;font-size:16px;line-height:1.6;color:${COLOR.ink};">${escapeHtml(block.text)}</div>`
		case "job": {
			const box = block.isBest
				? `background:${COLOR.highlight};border-radius:12px;padding:18px;margin:0 0 8px;`
				: `padding:16px 0;border-top:1px solid ${COLOR.border};`
			const lines = block.lines
				.map((line) => `<div>${escapeHtml(line)}</div>`)
				.join("")
			return `<div style="${box}font-size:15px;line-height:1.6;color:${COLOR.muted};"><div style="font-size:17px;line-height:1.4;font-weight:600;color:${COLOR.ink};">${escapeHtml(block.title)}</div>${lines}<div style="margin-top:6px;">${linkHtml({ label: COPY.seeJob, url: block.url })}</div></div>`
		}
		case "button":
			return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:8px 0 28px;"><tr><td style="background:${COLOR.primary};border-radius:10px;"><a href="${escapeHtml(block.link.url)}" style="display:inline-block;padding:14px 22px;font-size:16px;font-weight:600;color:${COLOR.card};text-decoration:none;">${escapeHtml(block.link.label)}</a></td></tr></table>`
		case "question":
			return `<div style="border-top:1px solid ${COLOR.border};margin-top:8px;padding-top:18px;font-size:15px;line-height:1.9;color:${COLOR.ink};">${escapeHtml(block.text)}<br>${block.links.map(linkHtml).join(" &nbsp;|&nbsp; ")}</div>`
	}
}

function blockToText(block: Block): string {
	switch (block.type) {
		case "text":
			return block.lines.join("\n")
		case "heading":
		case "quote":
			return block.text
		case "highlight":
			return `${block.title}\n${block.detail}`
		case "job":
			return [block.title, ...block.lines, `${COPY.seeJob}: ${block.url}`]
				.join("\n")
		case "button":
			return `${block.link.label}: ${block.link.url}`
		case "question":
			return [
				block.text,
				...block.links.map(({ label, url }) => `${label}: ${url}`),
			].join("\n")
	}
}

/** The shared frame: one 600px column that also fits a phone. */
export function wrapHtml(
	subject: string,
	preview: string,
	bodyHtml: string,
	footerHtml: string,
): string {
	return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:${COLOR.background};font-family:${FONT};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:${COLOR.card};border:1px solid ${COLOR.border};border-radius:14px;"><tr><td style="padding:28px 24px;text-align:left;">
<div style="font-size:15px;font-weight:700;color:${COLOR.primary};margin:0 0 20px;">ApplyJet AI</div>
${bodyHtml}
<div style="border-top:1px solid ${COLOR.border};margin-top:28px;padding-top:18px;font-size:13px;line-height:1.5;color:${COLOR.muted};">${footerHtml}</div>
</td></tr></table>
</td></tr></table>
</body>
</html>`
}

const footerLine = (html: string) => `<p style="margin:0 0 6px;">${html}</p>`

/** Every newsletter email, in HTML and plain text, from fixed wording. */
export function renderEmail(input: RenderInput): RenderedEmail {
	const { subject, preview, blocks, note } = draftEmail(input)
	const greeting = text(`Hi ${input.firstName?.trim() || DEFAULT_FIRST_NAME},`)
	const allBlocks = [greeting, ...blocks]
	const sender = `ApplyJet AI, ${input.config.mailingAddress}`
	const { unsubscribe } = input.links
	const bodyHtml = allBlocks.map(blockToHtml).join("\n")

	return {
		subject,
		preview,
		bodyHtml,
		html: wrapHtml(
			subject,
			preview,
			bodyHtml,
			[
				footerLine(escapeHtml(note)),
				footerLine(escapeHtml(COPY.consent)),
				footerLine(escapeHtml(sender)),
				footerLine(linkHtml({ label: "Unsubscribe", url: unsubscribe })),
			].join(""),
		),
		text: [
			...allBlocks.map(blockToText),
			[note, "", COPY.consent, sender, `Unsubscribe: ${unsubscribe}`].join("\n"),
		].join("\n\n"),
	}
}

export interface ActionEmailInput {
	subject: string
	preview: string
	/** Trusted HTML. Escape anything that came from a person or a job board. */
	bodyHtml: string
	bodyText: string
	link: Link
	mailingAddress: string
}

/** Short emails with one button: confirming an address, stopping a send. */
export function renderActionEmail(input: ActionEmailInput): RenderedEmail {
	const { subject, preview, bodyHtml, bodyText, link, mailingAddress } = input
	return {
		subject,
		preview,
		bodyHtml,
		html: wrapHtml(
			subject,
			preview,
			blockToHtml({ type: "button", link }) + bodyHtml,
			escapeHtml(`ApplyJet AI, ${mailingAddress}`),
		),
		text: `${link.label}: ${link.url}\n\n${bodyText}\n\nApplyJet AI, ${mailingAddress}`,
	}
}
