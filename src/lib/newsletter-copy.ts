import {
	NEWSLETTER_LINK_ACTION,
	NEWSLETTER_STATUS,
	type NewsletterLinkAction,
	type NewsletterStatus,
	type SubscribeResult,
} from "@/lib/newsletter"

export const NEWSLETTER_COPY = {
	signupLabel: "Email me jobs that fit me, every Monday and Friday.",
	signupHint: "Optional. Unsubscribe any time.",
	settingTitle: "Monday and Friday emails",
	settingDescription:
		"Mondays: jobs that fit you. Fridays: a skill those jobs ask for. We pick them from your searches, target role and saved skills.",
	turnOn: "Turn on emails",
	turnOff: "Turn off emails",
	resend: "Send the link again",
	turnedOff: "Emails are off",
	loadError: "Could not load your email settings. Please refresh the page.",
	saveError: "Could not save your choice. Please try again.",
	bannerTitle: "Want jobs that fit you by email?",
	bannerDescription: "Every Monday and Friday. Unsubscribe any time.",
	bannerAccept: "Yes, email me",
	bannerClose: "No thanks",
	kickstartTitle: "Newsletter preview",
	kickstartDescription:
		"Builds the next Monday or Friday issue and emails the preview to the test inbox. Subscribers get nothing.",
	kickstartButton: "Email me the preview",
	kickstartWorking: "Reading jobs and building the preview…",
	kickstartAgain: "Still reading jobs. Keep this page open.",
	kickstartSent: "Preview sent. Check the test inbox.",
	kickstartStopped: "This issue was stopped, so no preview was sent.",
	kickstartError: "Could not start the preview. Please try again.",
} as const

export const NEWSLETTER_STATUS_COPY: Record<NewsletterStatus, string> = {
	[NEWSLETTER_STATUS.none]: "Emails are off.",
	[NEWSLETTER_STATUS.unsubscribed]: "Emails are off.",
	[NEWSLETTER_STATUS.pending]:
		"Almost there. Press the button in our email to confirm your address.",
	[NEWSLETTER_STATUS.subscribed]: "Emails are on.",
	[NEWSLETTER_STATUS.bounced]:
		"Emails are off because our last one could not be delivered to your address. Contact support if it works now.",
	[NEWSLETTER_STATUS.complained]:
		"Emails are off because one was marked as spam. Contact support to turn them back on.",
}

/** What to tell someone right after they say yes. */
export function describeSubscribeResult({
	status,
	isEmailSent,
}: SubscribeResult): string {
	if (status === NEWSLETTER_STATUS.pending) {
		return isEmailSent
			? "Check your inbox and confirm your address."
			: "Saved. We'll email you a link to confirm your address."
	}
	return NEWSLETTER_STATUS_COPY[status]
}

interface LinkPageCopy {
	title: string
	description: string
	button: string
	doneTitle: string
	doneDescription: string
}

export const NEWSLETTER_LINK_COPY: Record<NewsletterLinkAction, LinkPageCopy> = {
	[NEWSLETTER_LINK_ACTION.unsubscribe]: {
		title: "Stop these emails?",
		description:
			"You won't get the Monday and Friday emails any more. Your account stays as it is.",
		button: "Unsubscribe",
		doneTitle: "You're unsubscribed",
		doneDescription:
			"You won't get these emails again. You can turn them back on in your profile, under Privacy.",
	},
	[NEWSLETTER_LINK_ACTION.confirm]: {
		title: "Confirm your emails",
		description:
			"Jobs that fit you on Mondays, and a skill those jobs ask for on Fridays.",
		button: "Yes, send me the emails",
		doneTitle: "You're in",
		doneDescription:
			"Your first email comes on the next Monday or Friday. Add your target role and city so the jobs fit you.",
	},
	[NEWSLETTER_LINK_ACTION.stop]: {
		title: "Stop this newsletter?",
		description:
			"Nobody else will get this issue. The next one is made as usual.",
		button: "Stop this send",
		doneTitle: "Stopped",
		doneDescription: "Nothing more will be sent for this issue.",
	},
	[NEWSLETTER_LINK_ACTION.feedback]: {
		title: "Did this email help?",
		description: "Your answer helps us pick better jobs and skills for you.",
		button: "Send my answer",
		doneTitle: "Thank you",
		doneDescription:
			"To change what we pick, update your target role and city in your profile.",
	},
}

export const NEWSLETTER_LINK_ERROR_COPY = {
	expired: "This link has expired.",
	invalid: "This link is not complete. Please open it from the email again.",
	failed: "Something went wrong on our side. Please try again.",
} as const

export const NEWSLETTER_LINK_RESULT = {
	notPending: "not-pending",
	stopped: "stopped",
} as const

export const NEWSLETTER_LINK_NOTICE = {
	notPending:
		"There is nothing to confirm for this address. You can turn emails on in your profile, under Privacy.",
	tooLateToStop: "This issue has already finished, so there is nothing to stop.",
} as const
