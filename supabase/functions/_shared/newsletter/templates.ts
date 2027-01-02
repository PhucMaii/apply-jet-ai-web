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
	background: "#f4f3ef",
	border: "#e4e1d8",
	highlight: "#f4f1ff",
	card: "#ffffff",
	chip: "#f7f6f2",
} as const
const FONT =
	"-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const EMAIL_WIDTH_PX = 680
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
const CHIP_STYLE =
	`display:inline-block;margin:8px 8px 0 0;padding:10px 14px;border:1px solid ${COLOR.border};border-radius:999px;background:${COLOR.card};color:${COLOR.ink};font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;`

function linkHtml({ label, url }: Link): string {
	return `<a href="${escapeHtml(url)}" style="${LINK_STYLE}">${escapeHtml(label)}</a>`
}

function chipHtml({ label, url }: Link): string {
	return `<a href="${escapeHtml(url)}" style="${CHIP_STYLE}">${escapeHtml(label)}</a>`
}

function jobCardHtml(block: Extract<Block, { type: "job" }>): string {
	const [meta, ...details] = block.lines
	const card = block.isBest
		? `background:${COLOR.highlight};border:1px solid #d9d4ff;`
		: `background:${COLOR.card};border:1px solid ${COLOR.border};`
	const detailHtml = details
		.map((line) =>
			`<div style="margin-top:4px;font-size:14px;line-height:1.5;color:${COLOR.muted};">${escapeHtml(line)}</div>`
		)
		.join("")
	return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 12px;"><tr><td style="${card}border-radius:14px;padding:18px 20px;">
<div style="font-size:18px;line-height:1.35;font-weight:700;color:${COLOR.ink};">${escapeHtml(block.title)}</div>
${meta ? `<div style="margin-top:6px;font-size:14px;line-height:1.5;color:${COLOR.muted};">${escapeHtml(meta)}</div>` : ""}
${detailHtml}
<div style="margin-top:14px;"><a href="${escapeHtml(block.url)}" style="display:inline-block;padding:10px 14px;border-radius:10px;background:${COLOR.primary};color:${COLOR.card};font-size:14px;font-weight:600;line-height:1.2;text-decoration:none;">${escapeHtml(COPY.seeJob)}</a></div>
</td></tr></table>`
}

function blockToHtml(block: Block): string {
	switch (block.type) {
		case "text":
			return `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:${COLOR.ink};">${block.lines.map(escapeHtml).join("<br>")}</p>`
		case "heading":
			return `<h2 style="margin:32px 0 14px;font-size:12px;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;color:${COLOR.primary};font-weight:700;">${escapeHtml(block.text)}</h2>`
		case "highlight":
			return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;"><tr><td style="background:${COLOR.highlight};border:1px solid #d9d4ff;border-radius:14px;padding:22px 20px;"><div style="font-size:28px;line-height:1.2;font-weight:700;color:${COLOR.ink};">${escapeHtml(block.title)}</div><div style="margin-top:8px;font-size:16px;line-height:1.5;color:${COLOR.ink};">${escapeHtml(block.detail)}</div></td></tr></table>`
		case "quote":
			return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 16px;"><tr><td style="border-left:4px solid ${COLOR.primary};background:${COLOR.chip};border-radius:0 12px 12px 0;padding:14px 16px;font-size:16px;line-height:1.6;color:${COLOR.ink};">${escapeHtml(block.text)}</td></tr></table>`
		case "job":
			return jobCardHtml(block)
		case "button":
			return `<table role="presentation" cellspacing="0" cellpadding="0" class="email-button" style="margin:12px 0 28px;"><tr><td style="background:${COLOR.primary};border-radius:12px;"><a href="${escapeHtml(block.link.url)}" style="display:inline-block;padding:15px 24px;font-size:16px;font-weight:700;line-height:1.2;color:${COLOR.card};text-decoration:none;">${escapeHtml(block.link.label)}</a></td></tr></table>`
		case "question":
			return `<div style="border-top:1px solid ${COLOR.border};margin-top:12px;padding-top:20px;font-size:16px;line-height:1.5;color:${COLOR.ink};"><div>${escapeHtml(block.text)}</div><div>${block.links.map(chipHtml).join("")}</div></div>`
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

/** The shared frame: a 680px column that still fits a phone. */
export function wrapHtml(
	subject: string,
	preview: string,
	bodyHtml: string,
	footerHtml: string,
): string {
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(subject)}</title>
<style>
@media only screen and (max-width:720px) {
  .email-shell { padding:16px 10px !important; }
  .email-card { padding:24px 18px !important; }
  .email-button, .email-button td, .email-button a { width:100% !important; }
  .email-button a { box-sizing:border-box; text-align:center; }
}
</style>
</head>
<body style="margin:0;background:${COLOR.background};font-family:${FONT};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td class="email-shell" align="center" style="padding:32px 16px;">
<!--[if mso]><table role="presentation" width="${EMAIL_WIDTH_PX}" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:${EMAIL_WIDTH_PX}px;background:${COLOR.card};border:1px solid ${COLOR.border};border-radius:18px;">
<tr><td style="height:6px;background:${COLOR.primary};border-radius:18px 18px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td class="email-card" style="padding:32px 36px 28px;text-align:left;">
<div style="font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${COLOR.primary};margin:0 0 22px;">ApplyJet AI</div>
${bodyHtml}
<div style="border-top:1px solid ${COLOR.border};margin-top:32px;padding-top:18px;font-size:13px;line-height:1.55;color:${COLOR.muted};">${footerHtml}</div>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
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
			bodyHtml + blockToHtml({ type: "button", link }),
			escapeHtml(`ApplyJet AI, ${mailingAddress}`),
		),
		text: `${link.label}: ${link.url}\n\n${bodyText}\n\nApplyJet AI, ${mailingAddress}`,
	}
}
