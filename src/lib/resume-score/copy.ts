export const RESUME_SCORE_SECTION_ID = "resume-score"

export const RESUME_SCORE_COPY = {
	eyebrow: "Free resume score",
	title: "See how well your resume matches the job",
	description:
		"Add your resume and one job description. You get a match score and the fixes that raise it most. No account needed.",
	form: {
		resumeLabel: "Your resume",
		resumeHint: "PDF or DOCX, up to 5 MB",
		dropTitle: "Drop your resume here",
		browse: "or click to choose a file",
		removeFile: "Remove file",
		pasteInstead: "Paste the text instead",
		uploadInstead: "Upload a file instead",
		pastePlaceholder: "Paste your full resume here…",
		jobLabel: "Job description",
		jobHint: "Copy the whole posting, including the requirements",
		jobPlaceholder: "Paste the job description here…",
		submit: "Get my match score",
		submitting: "Scoring your resume…",
		privacyBefore:
			"We save your resume and this job so they are in your account if you sign up. See our ",
		privacyLink: "privacy policy",
	},
	errors: {
		resumeRequired: "Add your resume to get a score.",
		resumeTooShort:
			"That looks too short to be a full resume. Paste all of it.",
		fileType: "Choose a PDF or DOCX file, or paste the text instead.",
		fileSize: "Choose a file that is 5 MB or smaller.",
		fileUnreadable:
			"We couldn't read text in that file. It may be a scan. Paste the text instead.",
		jobRequired: "Paste the job description you want to match.",
		jobTooShort:
			"Paste the full job description so there is enough to compare.",
		jobFewSkills:
			"We found too few skills in this job description to score it fairly. Include the requirements section, or try another posting.",
		unexpected: "Something went wrong while scoring. Please try again.",
	},
	report: {
		scoreLabel: "Your match score",
		projected: (projectedScore: number) =>
			`Start with the top fixes and you could reach about ${projectedScore}.`,
		keywords: (matched: number, total: number) =>
			`${matched} of ${total} skills in this job are on your resume`,
		matchedTitle: "Already on your resume",
		moreMatched: (count: number) => `+${count} more`,
		noneMatched: "None of this job's skills are on your resume yet.",
		suggestionsTitle: "Fix these first",
		allSuggestionsTitle: "All your fixes",
		noSuggestions:
			"Your resume already covers every skill we found in this job.",
		points: (points: number) => `+${points} pts`,
		scoreAnother: "Score another job",
	},
	locked: {
		title: (count: number) =>
			count === 1 ? "1 more fix is waiting" : `${count} more fixes are waiting`,
		points: (points: number) =>
			`Together they are worth up to ${points} more points.`,
		cta: "Unlock all my fixes",
		note: "Free account. No credit card.",
	},
	signup: {
		title: "Turn this score into an application",
		description:
			"Your resume, this job and your score move into your free account.",
		actions: [
			{ id: "tailor", label: "Tailor my resume to this job" },
			{ id: "save", label: "Save my score" },
			{ id: "track", label: "Track this application" },
		],
		logInBefore: "Already have an account?",
		logIn: "Log in",
	},
	member: {
		title: "It's all in your account",
		description:
			"We fill your profile from this resume, then tailor it to the job. Check the wording before you apply.",
		tailor: "Tailor my resume to this job",
		tailoring: "Preparing your resume…",
		tailorFailed: "We couldn't tailor your resume. Please try again.",
		application: "Open this job",
	},
	saveFailed:
		"Your score is ready, but we couldn't save it to carry into an account.",
	retrySave: "Try saving again",
} as const
