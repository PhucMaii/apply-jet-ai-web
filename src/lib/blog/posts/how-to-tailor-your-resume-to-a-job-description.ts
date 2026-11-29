import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const TAILOR_RESUME_POST: BlogPost = {
	slug: "how-to-tailor-your-resume-to-a-job-description",
	categorySlug: BLOG_CATEGORY_SLUG.resumeTailoring,
	title: "How to Tailor Your Resume to a Job Description in 20 Minutes",
	excerpt:
		"Tailoring doesn't mean rewriting your resume from scratch. It means making the right five changes, in the employer's own words. Here's a 20-minute routine you can repeat for every application.",
	seoTitle: "How to Tailor Your Resume to a Job Description | ApplyJet",
	seoDescription:
		"A 20-minute, 7-step routine to tailor your resume to any job description: find the must-haves, mirror the keywords, and rewrite bullets with real results.",
	publishedAt: "2026-11-28",
	readingMinutes: 8,
	tags: ["tailor resume", "resume keywords", "job description", "resume tips"],
	coverImage: "/blog/ats-scoring-2026.png",
	coverImageAlt: "Professional reviewing a resume document in a modern office",
	relatedSlugs: [
		"ats-myths-vs-facts",
		"should-you-use-ai-to-write-your-resume",
		"how-ats-scoring-works-in-2026-and-how-to-beat-it",
	],
	blocks: [
		{
			type: "paragraph",
			text: "A recruiter reading your resume is asking one question: does this person match what we need? A tailored resume answers it in the first few seconds, using the same words the job posting uses. A generic one makes the reader do the matching—and most won't.",
		},
		{
			type: "paragraph",
			text: "The good news: tailoring is mostly editing, not writing. With a solid base resume, the routine below takes about 20 minutes.",
		},
		{ type: "heading", level: 2, text: "What does it mean to tailor a resume?" },
		{
			type: "paragraph",
			text: "Tailoring a resume means adjusting your existing, truthful experience so it clearly matches one specific job. You reorder and reword bullets, mirror the posting's key terms, and lead with the most relevant results. You never invent experience—you make the relevant parts impossible to miss.",
		},
		{ type: "heading", level: 2, text: "How to tailor your resume in 7 steps" },
		{ type: "heading", level: 3, text: "1. Find the five must-haves (5 minutes)" },
		{
			type: "paragraph",
			text: "Read the posting once, then go back to the requirements. Highlight the five things that appear most often or are listed first: usually a couple of tools or hard skills, a type of experience, and one or two soft skills. Ignore the boilerplate about culture and benefits. Our [Posting decoded](/blog/hiring/job-posting-decoded) series does this on a real posting three times a week if you want to see it in action.",
		},
		{ type: "heading", level: 3, text: "2. Make a keyword list in their words" },
		{
			type: "paragraph",
			text: "Write each must-have exactly as the posting phrases it. If they say 'stakeholder management', don't write 'working with partners'. If they say 'Power BI', don't just write 'dashboards'. Applicant tracking systems and recruiters both search for the employer's wording.",
		},
		{ type: "heading", level: 3, text: "3. Rewrite your headline and summary" },
		{
			type: "paragraph",
			text: "Change your top line to match the role title and your two strongest matching skills—for example, 'Data Analyst — SQL, Tableau, A/B testing'. If you use a summary, keep it to two lines that name the role and your most relevant result.",
		},
		{ type: "heading", level: 3, text: "4. Reorder and sharpen your top bullets" },
		{
			type: "paragraph",
			text: "Under each recent role or project, move the bullets that prove the must-haves to the top. Then rewrite the top two using a simple formula: action + what you did + tool + measurable result.",
		},
		{
			type: "list",
			items: [
				"Before: 'Responsible for reporting and helping the team with data.'",
				"After: 'Built weekly SQL and Tableau reports for a 6-person sales team, cutting manual reporting time from 4 hours to 30 minutes.'",
			],
		},
		{ type: "heading", level: 3, text: "5. Update your skills section" },
		{
			type: "paragraph",
			text: "Add every keyword from your list that's true for you, using their exact spelling. Put the most relevant ones first. Remove skills that have nothing to do with this role—they dilute the signal.",
		},
		{ type: "heading", level: 3, text: "6. Check honesty and readability" },
		{
			type: "paragraph",
			text: "Read it as the hiring manager. Can you back up every line in an interview? Is the layout a simple single column with standard headings like Experience, Education and Skills? Fancy layouts can confuse some parsers—see [ATS myths vs facts](/blog/ats-myths-vs-facts) for what actually matters.",
		},
		{ type: "heading", level: 3, text: "7. Save it with a clear name" },
		{
			type: "paragraph",
			text: "Export a text-based PDF unless the posting asks for Word, and name it 'Firstname-Lastname-Role-Company.pdf'. Keep a copy so you know exactly what each employer saw.",
		},
		{
			type: "callout",
			title: "Don't keyword-stuff",
			text: "Pasting the job description in white text or repeating a term ten times doesn't help. Recruiters see the parsed text, and it reads as a red flag. Each keyword should appear where it's backed by a real bullet.",
		},
		{ type: "heading", level: 2, text: "How long should tailoring take?" },
		{
			type: "paragraph",
			text: "Around 20 minutes for your top-choice roles, and five for good-fit roles where you only adjust the headline and skills. If it's taking an hour, your base resume probably needs work first. Our guide to [how many jobs to apply to per week](/blog/how-many-jobs-to-apply-to-per-week) explains how to split your week between the two.",
		},
		{ type: "heading", level: 2, text: "Can AI tailor a resume for you?" },
		{
			type: "paragraph",
			text: "AI is good at spotting which keywords are missing and tightening your wording. It's bad at knowing what you actually did. Use it as an editor working from your real experience, and verify every line. We cover the do's and don'ts in [should you use AI to write your resume](/blog/should-you-use-ai-to-write-your-resume).",
		},
		{
			type: "paragraph",
			text: "ApplyJet does the matching step for you: paste a job description, see your live match score and the missing keywords, and rewrite your real bullets to fit—then check which skills are trending in the [skill of the week](/blog/hiring/skill-of-the-week).",
		},
	],
}
