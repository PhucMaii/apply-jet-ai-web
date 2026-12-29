import { FEATURES } from "@/lib/features"
import { JOB_SEARCH_KIT_SHORT_NAME } from "@/lib/offer-copy"

interface FeatureGuardCopy {
	title: string
	defaultDescription: string
	upgrade: string
	lockedLabel: string
	hiringDescription: string
	featureTitle: (featureName: string) => string
}

const MONTHLY_GUARD_COPY = {
	title: "Pro feature",
	defaultDescription:
		"Upgrade to Pro to unlock this feature and remove usage limits.",
	upgrade: "Upgrade to Pro",
	lockedLabel: "Pro",
	hiringDescription:
		"Find recruiter and hiring manager emails for this role with a Pro plan.",
	featureTitle: (featureName: string) => `${featureName} is a Pro feature`,
}

const PACK_GUARD_COPY = {
	title: "Credits used up",
	defaultDescription:
		"Buy a one-time pack from Billing to keep generating.",
	upgrade: "Buy a pack",
	lockedLabel: "Pack",
	hiringDescription:
		`Hiring-contact searches come with the ${JOB_SEARCH_KIT_SHORT_NAME} and Advanced Pack.`,
	featureTitle: (featureName: string) => `${featureName} needs a pack`,
}

export const PRO_FEATURE_GUARD_COPY: FeatureGuardCopy = FEATURES.monthlyPlans
	? MONTHLY_GUARD_COPY
	: PACK_GUARD_COPY
