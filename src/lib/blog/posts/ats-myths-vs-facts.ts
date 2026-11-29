import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const ATS_MYTHS_POST: BlogPost = {
	slug: "ats-myths-vs-facts",
	categorySlug: BLOG_CATEGORY_SLUG.atsResume,
	title: "Do ATS Systems Auto-Reject Resumes? 7 ATS Myths vs Facts",
	excerpt:
		"The ATS gets blamed for every rejection. Some of the warnings are true, many are outdated, and a few will actively hurt your resume. Here's what's real.",
	seoTitle: "Do ATS Systems Auto-Reject Resumes? 7 Myths vs Facts | ApplyJet",
	seoDescription:
		"Do applicant tracking systems really auto-reject resumes? Seven common ATS myths vs facts: formatting, PDFs, keyword stuffing, ATS scores and who actually decides.",
	publishedAt: "2026-11-28",
	readingMinutes: 7,
	tags: ["ATS", "applicant tracking system", "resume format", "resume keywords"],
	coverImage: "/blog/ats-keywords.png",
	coverImageAlt: "Job seeker working on a laptop at a conference table",
	relatedSlugs: [
		"how-ats-scoring-works-in-2026-and-how-to-beat-it",
		"how-to-tailor-your-resume-to-a-job-description",
		"how-recruiters-use-ai-to-screen-resumes",
	],
	blocks: [
		{
			type: "paragraph",
			text: "An applicant tracking system (ATS) is the software companies use to collect, store and manage applications. Greenhouse, Lever, Ashby, Workday and iCIMS are common examples. Because it's the first thing your resume touches, it gets blamed for everything. Let's separate the useful advice from the folklore.",
		},
		{ type: "heading", level: 2, text: "Do ATS systems automatically reject resumes?" },
		{
			type: "paragraph",
			text: "Usually not on their own. Most applicant tracking systems store, parse and rank applications so recruiters can search and filter them. Automatic rejections typically come from knockout questions you answered—like work authorization, location or a required license—or from settings a recruiter chose, not from the software judging your resume.",
		},
		{ type: "heading", level: 2, text: "Myth 1: \"The ATS rejects most resumes before a human sees them\"" },
		{
			type: "paragraph",
			text: "Fact: ranking is more common than rejecting. Your resume sits in a database, and recruiters see the candidates who rank highest for their search or match score first. If you're low in that ranking, nobody may get to you—so it feels like an auto-reject. The fix is the same either way: match the posting clearly.",
		},
		{ type: "heading", level: 2, text: "Myth 2: \"You need an ATS score of 80% or more\"" },
		{
			type: "paragraph",
			text: "Fact: there is no universal ATS score. Different systems and resume checkers calculate match differently, and employers rarely set a hard numeric cutoff on your resume alone. A match score is a useful guide to what's missing, not a pass mark. See [how ATS scoring works in 2026](/blog/how-ats-scoring-works-in-2026-and-how-to-beat-it).",
		},
		{ type: "heading", level: 2, text: "Myth 3: \"Any design or color will break the ATS\"" },
		{
			type: "paragraph",
			text: "Partly true. Color and a clean font are fine. What causes trouble is structure: multi-column layouts, text inside tables or text boxes, icons instead of words, and headers or footers holding key information. Some parsers read these out of order or skip them. A single column with standard section headings is the safest choice.",
		},
		{ type: "heading", level: 2, text: "Myth 4: \"Hidden keywords in white text will get you through\"" },
		{
			type: "paragraph",
			text: "False, and risky. The parsed text—including anything hidden—is what recruiters often see in the ATS. A block of copied job description in your resume looks like an attempt to game the system. Put real keywords where they're backed by real experience instead. Our [tailoring guide](/blog/how-to-tailor-your-resume-to-a-job-description) shows how.",
		},
		{ type: "heading", level: 2, text: "Myth 5: \"Never send a PDF\"" },
		{
			type: "paragraph",
			text: "Mostly outdated. Modern applicant tracking systems parse text-based PDFs well. The exception is a scanned or image-only PDF, which has no text to read. If the posting specifically asks for a Word document, send one; otherwise a PDF exported from a word processor is fine.",
		},
		{ type: "heading", level: 2, text: "Myth 6: \"One strong resume works for every job\"" },
		{
			type: "paragraph",
			text: "False. Recruiters search and filter by the skills and titles in their posting, and AI ranking tools compare your resume to that specific job. The same resume can rank near the top for one role and near the bottom for another. Light tailoring for each application is what moves you up.",
		},
		{ type: "heading", level: 2, text: "Myth 7: \"The ATS is an AI that decides who gets hired\"" },
		{
			type: "paragraph",
			text: "Half true in 2026. Many systems now include AI features that summarize, rank or recommend candidates. But in most hiring processes a person still decides who moves forward, and some places regulate automated hiring tools. For the details, read [how recruiters use AI to screen resumes](/blog/how-recruiters-use-ai-to-screen-resumes).",
		},
		{ type: "heading", level: 2, text: "What actually helps you get through" },
		{
			type: "list",
			items: [
				"A single-column layout with standard headings: Experience, Education, Skills, Projects.",
				"The job's exact keywords, used where they're true and supported by a bullet.",
				"A job title line that matches the role you're applying for.",
				"Accurate answers to knockout questions—these are where real auto-rejections happen.",
				"Applying early, while recruiters are actively reviewing. Fresh roles are listed on our [latest entry-level jobs](/blog/hiring/entry-level-jobs) page.",
			],
		},
	],
}
