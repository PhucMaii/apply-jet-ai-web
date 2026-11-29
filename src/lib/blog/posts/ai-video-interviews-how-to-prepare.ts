import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const AI_INTERVIEWS_POST: BlogPost = {
	slug: "ai-video-interviews-how-to-prepare",
	categorySlug: BLOG_CATEGORY_SLUG.aiHiring,
	title: "AI Interviews and One-Way Video Screens: How to Prepare",
	excerpt:
		"No interviewer, a countdown timer and a camera staring back. One-way video and AI interviews feel strange, but they reward preparation more than charisma. Here's how to do well.",
	seoTitle: "How to Prepare for AI and One-Way Video Interviews | ApplyJet",
	seoDescription:
		"What one-way video and AI interviews are, what they evaluate, and a step-by-step plan to prepare: setup, structured answers, timing, practice and your rights.",
	publishedAt: "2026-11-28",
	readingMinutes: 7,
	tags: ["AI interview", "one-way video interview", "interview tips", "AI in hiring"],
	coverImage: "/blog/tool-comparison.png",
	coverImageAlt: "Successful handshake after a job interview in a bright office",
	relatedSlugs: [
		"how-recruiters-use-ai-to-screen-resumes",
		"how-to-tailor-your-resume-to-a-job-description",
		"why-the-job-market-feels-so-hard",
	],
	blocks: [
		{
			type: "paragraph",
			text: "More first-round interviews now happen without a person on the other end. You get a link, a set of questions, and a limited time to record each answer—or an AI interviewer that asks questions and follows up by voice or chat. It's efficient for employers screening many candidates, and it can feel awkward for you. Preparation closes most of that gap.",
		},
		{ type: "heading", level: 2, text: "What is a one-way video interview?" },
		{
			type: "paragraph",
			text: "A one-way video interview is a recorded screen with no live interviewer. You see each question on screen, get a short time to think, then record your answer within a time limit. Recruiters—and sometimes AI tools—review the recordings later. AI interviewers work similarly but can ask follow-up questions in real time.",
		},
		{ type: "heading", level: 2, text: "What do these interviews evaluate?" },
		{
			type: "paragraph",
			text: "Mostly what you say: whether your answers address the question, show relevant experience and match the skills in the job posting. Transcripts make content easy to compare across candidates. Some vendors have publicly moved away from analyzing facial expressions, but you should assume your answer's substance and clarity are what count.",
		},
		{ type: "heading", level: 2, text: "How to prepare, step by step" },
		{ type: "heading", level: 3, text: "1. Set up your space the day before" },
		{
			type: "list",
			items: [
				"Put the camera at eye level and sit facing a light source, not with a window behind you.",
				"Use earbuds or a headset with a mic if your laptop audio echoes.",
				"Close notifications and tell anyone at home when you're recording.",
				"Run the platform's practice question if it offers one—most do.",
			],
		},
		{ type: "heading", level: 3, text: "2. Map the job's must-haves to stories" },
		{
			type: "paragraph",
			text: "Pull the five must-haves from the posting—the same list you'd use to [tailor your resume](/blog/how-to-tailor-your-resume-to-a-job-description). For each, prepare one short story from work, school or a project that proves it. Use the posting's own words when you describe your skills.",
		},
		{ type: "heading", level: 3, text: "3. Structure every answer" },
		{
			type: "paragraph",
			text: "Use a simple shape: the situation in one sentence, what you did, and the result—with a number if you have one. Aim for 60 to 90 seconds per answer unless told otherwise. Structured answers are easier for both people and AI tools to follow.",
		},
		{ type: "heading", level: 3, text: "4. Practice with a timer and a camera" },
		{
			type: "paragraph",
			text: "Record yourself answering three common questions: tell me about yourself, why this role, and a time you solved a problem. Watch them back once. You'll catch filler words, rambling openings and answers that never reach a result.",
		},
		{ type: "heading", level: 3, text: "5. On the day" },
		{
			type: "list",
			items: [
				"Read each question fully and use the thinking time to pick your story.",
				"Look at the camera, not your own video.",
				"If retakes are allowed, use one only when an answer clearly went wrong—your second take is rarely dramatically better.",
				"Keep a short note of keywords nearby, but don't read a script; it shows.",
			],
		},
		{ type: "heading", level: 2, text: "Your rights in AI interviews" },
		{
			type: "paragraph",
			text: "Some places require employers to tell you when AI is used. Illinois, for example, requires notice and consent before AI is used to analyze video interviews, and New York City regulates automated hiring tools more broadly. You can also ask for a reasonable accommodation, such as extra time or an alternative format, if a disability affects how you'd perform in a timed recording. For more on how employers use these tools, see [how recruiters use AI to screen resumes](/blog/how-recruiters-use-ai-to-screen-resumes).",
		},
		{
			type: "callout",
			title: "The real goal",
			text: "A one-way interview is a screen for a conversation with a human. You don't need to be perfect—just clear, relevant and specific enough to earn the next round.",
		},
		{
			type: "paragraph",
			text: "Looking for roles to practice on? The [latest entry-level jobs](/blog/hiring/entry-level-jobs) and [new remote jobs](/blog/hiring/remote-jobs) pages list fresh postings from the past week.",
		},
	],
}
