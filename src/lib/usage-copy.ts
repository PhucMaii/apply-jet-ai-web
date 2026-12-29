import type { UsageMetricKey } from "@/types/user-usage"

export const USAGE_COPY = {
	pageTitle: "Usage",
	pageDescription:
		"Track how much of your plan allowance you have used.",
	freePlanHint:
		"Resume builder is free forever. Starter includes free AI tries, cover letters, and downloads. Buy a one-time pack when you need more credits.",
	proPlanHint:
		"Your Pro plan includes unlimited generations, downloads, and HR contact search.",
	unlimited: "Unlimited",
	remaining: "remaining",
	used: "used",
	noUsageDataTitle: "Usage data unavailable",
	noUsageDataDescription:
		"We could not load your usage yet. Try refreshing the page or contact support if this persists.",
	upgradeTitle: "Need more generations?",
	upgradeDescription:
		"Buy a one-time pack from Billing. The Job Search Kit is the usual next step.",
	upgradeCta: "See packs",
	limitReached: "Buy a one-time pack to keep generating.",
	loading: "Loading usage…",
} as const

export const USAGE_METRIC_COPY: Record<
	UsageMetricKey,
	{ label: string; description: string }
> = {
	aiGenerations: {
		label: "AI generations",
		description: "AI rewrites and tailored content generations.",
	},
	coverLetters: {
		label: "Cover letters",
		description: "Personalized cover letters for your applications.",
	},
	filesDownload: {
		label: "Resume downloads",
		description: "PDF exports of tailored resumes.",
	},
	findHr: {
		label: "HR contacts",
		description: "Searches for hiring contacts for a role.",
	},
}
