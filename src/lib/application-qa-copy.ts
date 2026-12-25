export const APPLICATION_QA_COPY = {
	tab: "Q&A",
	tabFull: "Application Q&A",
	title: "Ask about this application",
	subtitle:
		"Paste a question from the job form. Answers use only your resume, profile, and this job description.",
	groundedHint:
		"If a fact is missing, the assistant will say so and ask you instead of guessing.",
	emptyTitle: "What did the application ask?",
	emptyBody:
		"Type the exact question from the employer form. You’ll get a paste-ready answer based on data already in ApplyJet.",
	composerLabel: "Application question",
	composerPlaceholder:
		"e.g. Why do you want to work here? Describe a project you’re proud of.",
	send: "Get answer",
	sending: "Writing answer…",
	copy: "Copy answer",
	copied: "Answer copied",
	copyFailed: "Couldn’t copy the answer",
	feedbackTitle: "Does this answer match what you expected?",
	feedbackHint:
		"Keep it if it looks right. If not, tell us what to change and regenerate.",
	keep: "Yes, keep it",
	regenerate: "Regenerate",
	regenerateWithNote: "Regenerate with this note",
	feedbackLabel: "What should change?",
	feedbackPlaceholder:
		"e.g. Use my internship at Acme, keep it under 80 words, mention Python.",
	kept: "Saved. You can copy this answer into the application.",
	missingTitle: "Needs a fact from you",
	askAgain: "Ask another question",
	loadFailed: "Couldn’t load previous answers.",
	answerFailed: "Couldn’t generate an answer. Please try again.",
	needQuestion: "Enter the application question first.",
	needJobDescription:
		"Add a job description on this application before asking questions.",
	needResume: "Upload a resume in your profile before asking questions.",
	limitReached: "You’ve used all application answers for this plan.",
	historyLabel: "Previous answers",
	userLabel: "You",
	assistantLabel: "ApplyJet",
	exampleWhy: "Why do you want this role?",
	exampleProject: "Tell us about a project you’re proud of.",
	exampleAuth: "Are you authorized to work in this location?",
} as const

export const APPLICATION_QA_EXAMPLES = [
	APPLICATION_QA_COPY.exampleWhy,
	APPLICATION_QA_COPY.exampleProject,
	APPLICATION_QA_COPY.exampleAuth,
] as const

export const COVER_LETTER_TAB_COPY = {
	toneLegend: "Tone",
	companyLabel: "Company name",
	jobTitleLabel: "Job title",
	hiringManagerLabel: "Hiring manager",
	hiringManagerOptional: "(optional)",
	hiringManagerPlaceholder: "e.g. Alex Chen",
	generate: "Generate cover letter",
	regenerate: "Regenerate cover letter",
	generating: "Generating cover letter…",
	generated: "Cover letter generated successfully",
	regenerated: "Cover letter regenerated successfully",
	generateFailed: "Couldn’t generate the cover letter. Please try again.",
	needProfile:
		"You need at least one education and one work experience or project to generate a cover letter",
	needJobDescription: "Please enter the job description",
	regenerateHint:
		"Change the company name, job title, hiring manager, or tone, then regenerate.",
	empty: "No cover letter generated yet for this application.",
	previewTitle: "Generated cover letter",
} as const
