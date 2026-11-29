import type { HiringCadence, TimeWindow } from "@/lib/blog-hiring/types"

const MS_PER_HOUR = 60 * 60 * 1000
const MS_PER_DAY = 24 * MS_PER_HOUR
export const DAYS_PER_WEEK = 7

const SUNDAY = 0
const MONDAY = 1
const TUESDAY = 2
const WEDNESDAY = 3
const THURSDAY = 4
const FRIDAY = 5
const SATURDAY = 6

/** UTC weekdays on which each cadence publishes a new edition. */
const EDITION_WEEKDAYS: Record<HiringCadence, readonly number[]> = {
	daily: [SUNDAY, MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY],
	threePerWeek: [MONDAY, WEDNESDAY, FRIDAY],
	weekly: [MONDAY],
}

export const CADENCE_LABEL: Record<HiringCadence, string> = {
	daily: "Updated daily",
	threePerWeek: "Updated Mon, Wed & Fri",
	weekly: "Updated every Monday",
}

function startOfUtcDay(date: Date): Date {
	return new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	)
}

/** Most recent UTC midnight on which this cadence published. */
export function getEditionStart(cadence: HiringCadence, now = new Date()): Date {
	const weekdays = EDITION_WEEKDAYS[cadence]
	const today = startOfUtcDay(now)
	const daysBack = Array.from({ length: DAYS_PER_WEEK }, (_, index) => index)
		.find((offset) => {
			const weekday = (today.getUTCDay() - offset + DAYS_PER_WEEK) % DAYS_PER_WEEK
			return weekdays.includes(weekday)
		}) ?? 0
	return new Date(today.getTime() - daysBack * MS_PER_DAY)
}

/** Whole days since the Unix epoch — drives deterministic daily rotation. */
export function getEditionNumber(editionStart: Date): number {
	return Math.floor(editionStart.getTime() / MS_PER_DAY)
}

/** Rolling window ending at the current hour, so query keys stay stable for an hour. */
export function getRollingWindow(days: number, now = new Date()): TimeWindow {
	const until = Math.ceil(now.getTime() / MS_PER_HOUR) * MS_PER_HOUR
	return {
		since: new Date(until - days * MS_PER_DAY).toISOString(),
		until: new Date(until).toISOString(),
	}
}

interface WindowBeforeInput {
	end: Date
	days: number
	/** Shift the window this many days further into the past. */
	offsetDays?: number
}

/** Fixed window of `days` ending at `end` (e.g. the week before an edition). */
export function getWindowBefore({
	end,
	days,
	offsetDays = 0,
}: WindowBeforeInput): TimeWindow {
	const until = end.getTime() - offsetDays * MS_PER_DAY
	return {
		since: new Date(until - days * MS_PER_DAY).toISOString(),
		until: new Date(until).toISOString(),
	}
}

export interface WeekOverWeekWindows {
	thisWeek: TimeWindow
	lastWeek: TimeWindow
}

/** The full week before a weekly edition, and the week before that. */
export function getWeekOverWeekWindows(
	editionStart = getEditionStart("weekly"),
): WeekOverWeekWindows {
	return {
		thisWeek: getWindowBefore({ end: editionStart, days: DAYS_PER_WEEK }),
		lastWeek: getWindowBefore({
			end: editionStart,
			days: DAYS_PER_WEEK,
			offsetDays: DAYS_PER_WEEK,
		}),
	}
}

export function formatEditionDate(editionStart: Date): string {
	return editionStart.toLocaleDateString(undefined, {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	})
}
