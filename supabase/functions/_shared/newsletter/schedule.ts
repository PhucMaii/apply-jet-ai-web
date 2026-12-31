import { CAMPAIGN, type Campaign, NEWSLETTER } from "./config.ts"

/**
 * British Columbia stays on UTC-7 all year since 2026. The offset is fixed
 * here because older time zone data still switches Vancouver to UTC-8 in winter.
 */
const VANCOUVER_OFFSET_HOURS = -7
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

const PREPARE_HOUR = 2
const BUILD_HOUR = 7
const SEND_HOUR = 8
const STOP_SENDING_HOUR = 12
/** Leaves time to read the preview when an issue is built late. */
const MIN_REVIEW_MS = 30 * 60 * 1000

const CAMPAIGN_BY_WEEKDAY: Record<number, Campaign | undefined> = {
	1: CAMPAIGN.monday,
	5: CAMPAIGN.friday,
}

export const PHASE = {
	idle: "idle",
	prepare: "prepare",
	build: "build",
	send: "send",
} as const
export type Phase = (typeof PHASE)[keyof typeof PHASE]

export interface LocalTime {
	/** Calendar date in Vancouver, as YYYY-MM-DD. */
	date: string
	weekday: number
	hour: number
}

export function getVancouverTime(now: Date): LocalTime {
	const local = new Date(now.getTime() + VANCOUVER_OFFSET_HOURS * HOUR_MS)
	return {
		date: local.toISOString().slice(0, 10),
		weekday: local.getUTCDay(),
		hour: local.getUTCHours(),
	}
}

export interface ScheduleStep {
	phase: Phase
	campaign: Campaign | null
	sendDate: string
}

export interface PreviewIssue {
	campaign: Campaign
	sendDate: string
}

/**
 * The next Monday or Friday issue, including today when today is a send day.
 * Used when an admin asks for a preview outside the normal schedule.
 */
export function getNextPreviewIssue(now: Date): PreviewIssue {
	const { date, weekday } = getVancouverTime(now)
	const today = CAMPAIGN_BY_WEEKDAY[weekday]
	if (today) return { campaign: today, sendDate: date }

	const daysUntilMonday = (1 - weekday + 7) % 7
	const daysUntilFriday = (5 - weekday + 7) % 7
	const daysAhead = Math.min(daysUntilMonday, daysUntilFriday)
	const send = new Date(`${date}T00:00:00Z`)
	send.setUTCDate(send.getUTCDate() + daysAhead)
	const sendDate = send.toISOString().slice(0, 10)
	return {
		campaign: daysAhead === daysUntilMonday ? CAMPAIGN.monday : CAMPAIGN.friday,
		sendDate,
	}
}

/** What the schedule should be doing right now. */
export function getScheduleStep(now: Date): ScheduleStep {
	const { date, weekday, hour } = getVancouverTime(now)
	const campaign = CAMPAIGN_BY_WEEKDAY[weekday] ?? null
	return { phase: campaign ? getPhase(hour) : PHASE.idle, campaign, sendDate: date }
}

function getPhase(hour: number): Phase {
	if (hour < PREPARE_HOUR || hour >= STOP_SENDING_HOUR) return PHASE.idle
	if (hour < BUILD_HOUR) return PHASE.prepare
	return hour < SEND_HOUR ? PHASE.build : PHASE.send
}

/** An issue goes out only after its preview has had time to be read. */
export function isReviewTimeOver(previewSentAt: string, now: Date): boolean {
	return now.getTime() - Date.parse(previewSentAt) >= MIN_REVIEW_MS
}

export interface DateWindow {
	since: Date
	/** Exclusive: midnight after the last day. */
	until: Date
}

/** Full Monday-to-Sunday weeks before the send date, in Vancouver time. */
function getWindow(sendDate: string, days: number): DateWindow {
	const midnight = Date.parse(`${sendDate}T00:00:00Z`) -
		VANCOUVER_OFFSET_HOURS * HOUR_MS
	const daysSinceMonday = (new Date(`${sendDate}T00:00:00Z`).getUTCDay() + 6) % 7
	const until = midnight - daysSinceMonday * DAY_MS
	return { since: new Date(until - days * DAY_MS), until: new Date(until) }
}

export function getPersonalWindow(sendDate: string): DateWindow {
	return getWindow(sendDate, NEWSLETTER.personalWindowDays)
}

export function getGeneralWindow(sendDate: string): DateWindow {
	return getWindow(sendDate, NEWSLETTER.generalWindowDays)
}

/** A stop link is useless once sending has finished for the day. */
export function getStopLinkExpiry(sendDate: string): number {
	return Date.parse(`${sendDate}T00:00:00Z`) +
		(STOP_SENDING_HOUR - VANCOUVER_OFFSET_HOURS) * HOUR_MS
}

function formatDate(date: Date, month: "short" | "long", withYear: boolean) {
	const local = new Date(date.getTime() + VANCOUVER_OFFSET_HOURS * HOUR_MS)
	return local.toLocaleDateString("en-US", {
		timeZone: "UTC",
		month,
		day: "numeric",
		...(withYear ? { year: "numeric" } : {}),
	})
}

/** "Dec 21" */
export function formatShortDate(date: Date): string {
	return formatDate(date, "short", false)
}

/** "December 21, 2026" */
export function formatFullDate(date: Date): string {
	return formatDate(date, "long", true)
}

/** The last day inside a window, for "from … to …". */
export function getLastDay({ until }: DateWindow): Date {
	return new Date(until.getTime() - HOUR_MS)
}
