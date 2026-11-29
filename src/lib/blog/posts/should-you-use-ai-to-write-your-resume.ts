import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const AI_RESUME_POST: BlogPost = {
	slug: "should-you-use-ai-to-write-your-resume",
	categorySlug: BLOG_CATEGORY_SLUG.resumeTailoring,
	title: "Should You Use AI to Write Your Resume? What Recruiters Notice",
	excerpt:
		"AI can make your resume sharper or make it sound like everyone else's. The difference is whether you use it as an editor or as an author. Here's how recruiters spot the second one.",
	seoTitle: "Should You Use AI to Write Your Resume? | ApplyJet",
	seoDescription:
		"Yes—as an editor, not an author. What recruiters notice in AI-written resumes, what AI is genuinely good at, and a workflow that won't make you sound generic.",
	publishedAt: "2026-11-28",
	readingMinutes: 6,
	tags: ["AI resume", "ChatGPT resume", "resume writing", "AI in hiring"],
	coverImage: "/blog/ats-scoring-2026.png",
	coverImageAlt: "Professional reviewing a resume document in a modern office",
	relatedSlugs: [
		"how-to-tailor-your-resume-to-a-job-description",
		"how-recruiters-use-ai-to-screen-resumes",
		"ats-myths-vs-facts",
	],
	blocks: [
		{
			type: "paragraph",
			text: "Almost everyone applying for jobs now has access to the same AI writing tools. That's exactly why a resume written start to finish by AI tends to blend into the pile. Used well, though, AI saves time and catches gaps you'd miss. The trick is knowing which job to give it.",
		},
		{ type: "heading", level: 2, text: "Should you use AI to write your resume?" },
		{
			type: "paragraph",
			text: "Yes, as an editor rather than an author. Give AI your real experience and the job posting, and let it suggest missing keywords, tighter wording and clearer structure. Don't let it invent achievements, numbers or skills. Every line should be something you can explain confidently in an interview.",
		},
		{ type: "heading", level: 2, text: "What recruiters notice in AI-written resumes" },
		{
			type: "list",
			items: [
				"The same buzzwords everywhere: 'spearheaded', 'leveraged', 'dynamic', 'results-driven', 'passionate'.",
				"Bullets that all follow the identical rhythm and length.",
				"Impressive-sounding claims with no tools, scope or numbers attached.",
				"A summary that could describe anyone in the field.",
				"Skills the candidate can't talk about when asked—this one comes out in the interview.",
			],
		},
		{
			type: "paragraph",
			text: "None of these get you auto-rejected by software. They make a recruiter skim faster and remember less. In a stack where many resumes sound alike, specifics are what stick—see [why the job market feels so hard](/blog/why-the-job-market-feels-so-hard) for why that matters more than ever.",
		},
		{ type: "heading", level: 2, text: "What AI is genuinely good at" },
		{
			type: "list",
			items: [
				"Pulling the key requirements and keywords out of a long job posting.",
				"Comparing your resume with a posting and listing what's missing.",
				"Tightening a wordy bullet you wrote into one clear line.",
				"Suggesting stronger action verbs and catching grammar slips.",
				"Drafting a first version of a cover letter from your real notes, which you then rewrite in your own voice.",
			],
		},
		{ type: "heading", level: 2, text: "A simple workflow that keeps it honest" },
		{
			type: "list",
			ordered: true,
			items: [
				"Write rough notes for each role: what you did, which tools, who it helped, and any number you can stand behind.",
				"Paste the job posting and ask for the five must-haves and the exact keywords.",
				"Ask AI to rewrite your notes into bullets using those keywords—and tell it not to add anything that isn't in your notes.",
				"Check every bullet: is it true, specific and something you could defend? Delete anything that isn't.",
				"Read it aloud. If a line doesn't sound like you, rewrite it.",
			],
		},
		{
			type: "callout",
			title: "Never let AI invent metrics",
			text: "If you don't know the exact number, use an honest estimate you can explain ('about 20 hours a month') or describe scope instead ('for a 6-person team'). Made-up numbers fall apart under a single follow-up question.",
		},
		{ type: "heading", level: 2, text: "A note on privacy" },
		{
			type: "paragraph",
			text: "Before pasting into any AI tool, remove details you wouldn't want stored—your full address, ID numbers, and confidential information about past employers or clients.",
		},
		{
			type: "paragraph",
			text: "ApplyJet is built around this editor approach: it scores your resume against a job description, shows the missing keywords, and rewrites your own bullets to fit—without inventing experience. For the manual version, follow our [20-minute tailoring routine](/blog/how-to-tailor-your-resume-to-a-job-description), and see a real posting broken down in [Posting decoded](/blog/hiring/job-posting-decoded).",
		},
	],
}
