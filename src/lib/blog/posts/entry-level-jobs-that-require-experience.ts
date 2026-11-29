import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const ENTRY_LEVEL_EXPERIENCE_POST: BlogPost = {
	slug: "entry-level-jobs-that-require-experience",
	categorySlug: BLOG_CATEGORY_SLUG.jobSearch,
	title: "Entry-Level Jobs That Want Experience: How to Get Past It",
	excerpt:
		"'Entry-level, 2–3 years required.' It's the most frustrating line in job search. Here's why it happens, when to apply anyway, and how to show experience you already have.",
	seoTitle: "Entry-Level Jobs That Want Experience: What to Do | ApplyJet",
	seoDescription:
		"Why entry-level jobs ask for experience, when to apply anyway, what counts as experience (projects, internships, part-time work), and how to show it on your resume.",
	publishedAt: "2026-11-28",
	readingMinutes: 7,
	tags: ["entry-level jobs", "new grad", "first job", "internships"],
	coverImage: "/blog/ats-keywords.png",
	coverImageAlt: "Job seeker working on a laptop at a conference table",
	relatedSlugs: [
		"how-to-tailor-your-resume-to-a-job-description",
		"how-many-jobs-to-apply-to-per-week",
		"why-the-job-market-feels-so-hard",
	],
	blocks: [
		{
			type: "paragraph",
			text: "You find a role labeled entry-level, read the requirements, and there it is: '2+ years of experience.' It feels like a trap—you need a job to get experience and experience to get a job. The reality is more flexible than the posting makes it sound.",
		},
		{ type: "heading", level: 2, text: "Why do entry-level jobs ask for experience?" },
		{
			type: "paragraph",
			text: "Job requirements are often a wish list, not a strict filter. Postings get copied from older templates, written to describe an ideal candidate, or padded to reduce applications. Many employers will interview someone who meets most of the core requirements and can show relevant work from internships, projects or part-time jobs.",
		},
		{ type: "heading", level: 2, text: "Should you apply if you don't have the experience?" },
		{
			type: "paragraph",
			text: "If you meet most of the must-have skills and the role is genuinely junior—titles like associate, junior, graduate or analyst I—apply. Skip roles where the experience requirement comes with senior responsibilities like managing a team or owning a budget. Those aren't really entry-level, whatever the label says.",
		},
		{ type: "heading", level: 2, text: "What counts as experience" },
		{
			type: "list",
			items: [
				"Internships and co-op terms, paid or unpaid.",
				"Part-time and student jobs—customer service, tutoring and retail build real, transferable skills.",
				"Class, capstone and personal projects with a real output: an app, a dashboard, an analysis, a campaign.",
				"Freelance or contract work, even small gigs.",
				"Volunteer roles with responsibility, such as running a club's events or social accounts.",
				"Research assistant and teaching assistant positions.",
				"Hackathons, case competitions and open-source contributions.",
			],
		},
		{ type: "heading", level: 2, text: "How to show it on your resume" },
		{ type: "heading", level: 3, text: "Give projects their own section" },
		{
			type: "paragraph",
			text: "Treat strong projects like jobs: a name, your role, the tools, and two bullets with results. 'Built a Python and SQL dashboard tracking 2,000 campus job postings; used by 3 student clubs' reads as experience because it is.",
		},
		{ type: "heading", level: 3, text: "Translate part-time work into the job's language" },
		{
			type: "paragraph",
			text: "A retail job can prove customer communication, handling pressure and accuracy with cash or inventory. Name those skills in the same words the posting uses. Our [tailoring guide](/blog/how-to-tailor-your-resume-to-a-job-description) walks through matching your bullets to a job description.",
		},
		{ type: "heading", level: 3, text: "Lead with skills the posting asks for" },
		{
			type: "paragraph",
			text: "Put a short skills line near the top that mirrors the posting's must-haves. Check the [skill of the week](/blog/hiring/skill-of-the-week) to see which skills employers are naming most in entry-level postings right now—and which ones are worth learning next.",
		},
		{ type: "heading", level: 2, text: "Where to find truly entry-level roles" },
		{
			type: "paragraph",
			text: "Spend more time where junior hiring is real. Our [latest entry-level jobs](/blog/hiring/entry-level-jobs) page lists the newest junior, new-grad and internship roles from the past week. [Who's hiring new grads this week](/blog/hiring/who-is-hiring-new-grads) ranks the companies opening the most entry-level roles, and the [daily city list](/blog/hiring/entry-level-jobs-today) shows five fresh roles in a different city every day.",
		},
		{ type: "heading", level: 2, text: "Add a human touch" },
		{
			type: "paragraph",
			text: "When you're light on experience, a short message can tip the balance. Find a recruiter or someone on the team and send two or three sentences: the role you applied for, one specific reason you fit, and one line of proof. Keep it brief and skip the attachments—they can look you up.",
		},
		{
			type: "callout",
			title: "Keep perspective",
			text: "Hearing nothing back from a role that asked for three years of experience isn't a judgment on you. Keep applying to good-fit roles and keep building proof—every project you finish makes the next application stronger.",
		},
	],
}
