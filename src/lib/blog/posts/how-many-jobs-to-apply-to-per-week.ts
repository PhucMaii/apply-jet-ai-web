import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const APPLICATIONS_PER_WEEK_POST: BlogPost = {
	slug: "how-many-jobs-to-apply-to-per-week",
	categorySlug: BLOG_CATEGORY_SLUG.jobSearch,
	title: "How Many Jobs Should You Apply to Per Week? A Realistic Plan",
	excerpt:
		"Spray-and-pray burns you out; perfectionism stalls you. Here's a tiered weekly plan that balances volume with tailoring—and how to tell which one is actually your problem.",
	seoTitle: "How Many Jobs Should You Apply to Per Week? | ApplyJet",
	seoDescription:
		"A realistic weekly application plan: how many jobs to apply to, how to split time between tailored and quick applications, and what to change when nobody replies.",
	publishedAt: "2026-11-28",
	readingMinutes: 6,
	tags: ["job applications", "job search plan", "job search strategy"],
	coverImage: "/blog/tool-comparison.png",
	coverImageAlt: "Successful handshake after a job interview in a bright office",
	relatedSlugs: [
		"how-to-tailor-your-resume-to-a-job-description",
		"why-the-job-market-feels-so-hard",
		"fake-job-postings-and-ghost-jobs",
	],
	blocks: [
		{
			type: "paragraph",
			text: "There are two ways to stall a job search. One is sending a hundred near-identical applications and hearing nothing. The other is spending a whole weekend perfecting a single application. The right number sits in between—and it depends less on a magic figure than on how you split your effort.",
		},
		{ type: "heading", level: 2, text: "How many jobs should you apply to per week?" },
		{
			type: "paragraph",
			text: "For most people, 10 to 20 applications a week is a sustainable range, as long as they're roles you genuinely fit. Within that, give your top three to five a fully tailored resume and a direct message to someone on the team. Consistency week after week matters more than any single big push.",
		},
		{ type: "heading", level: 2, text: "Use tiers, not a flat target" },
		{ type: "heading", level: 3, text: "A-list: 3–5 roles a week" },
		{
			type: "paragraph",
			text: "Roles where you match most of the must-haves and actually want the job. Each gets a resume tailored to the posting, a short note to a recruiter or hiring manager, and a follow-up a week later. Our [step-by-step tailoring guide](/blog/how-to-tailor-your-resume-to-a-job-description) gets this down to about 20 minutes.",
		},
		{ type: "heading", level: 3, text: "B-list: 8–15 roles a week" },
		{
			type: "paragraph",
			text: "Good fits you'd happily take. Use a resume version close to the role (for example, an 'analyst' version and a 'marketing' version), adjust the summary and skills to match the posting's wording, and apply. No outreach needed.",
		},
		{ type: "heading", level: 3, text: "Skip list" },
		{
			type: "paragraph",
			text: "Roles you're clearly underqualified for, postings showing [ghost-job signs](/blog/fake-job-postings-and-ghost-jobs), and anything you'd turn down if offered. Skipping these is how you protect time for the A-list.",
		},
		{ type: "heading", level: 2, text: "A sample week" },
		{
			type: "list",
			items: [
				"Monday: Collect fresh roles from the past few days. The [latest entry-level jobs](/blog/hiring/entry-level-jobs), [new remote jobs](/blog/hiring/remote-jobs) and [top tech company jobs](/blog/hiring/top-tech-company-jobs) pages are a quick start. Sort them into A and B.",
				"Tuesday and Wednesday: Tailor and send A-list applications, plus outreach messages.",
				"Thursday: Send B-list applications in one focused block.",
				"Friday: Follow up on last week's A-list, update your tracker, and spend an hour on a skill employers keep asking for—check the [skill of the week](/blog/hiring/skill-of-the-week).",
			],
		},
		{ type: "heading", level: 2, text: "Volume problem or targeting problem?" },
		{
			type: "paragraph",
			text: "Track three numbers: applications sent, responses (any reply from a human), and interviews. They point to different fixes.",
		},
		{
			type: "list",
			items: [
				"Few applications, decent responses: you have a volume problem. Add more B-list roles.",
				"Many applications, almost no responses: you have a resume or targeting problem. Sending more won't fix it. Tailor harder, check that your resume reads cleanly to an ATS (see [ATS myths vs facts](/blog/ats-myths-vs-facts)), and make sure you're applying to roles at the right level.",
				"Responses but no offers: the resume is working. Shift time from applying to interview practice.",
			],
		},
		{
			type: "callout",
			title: "A useful checkpoint",
			text: "If you've sent around 30 well-matched applications and heard nothing, pause and fix the resume before sending 30 more.",
		},
		{ type: "heading", level: 2, text: "Why applying early matters" },
		{
			type: "paragraph",
			text: "Recruiters often start reviewing as soon as applications arrive, and some roles close once there's a strong shortlist. Applying within the first few days of a posting gives you a better shot at being read by a person. That's why a weekly rhythm built around fresh postings beats occasional marathon sessions.",
		},
	],
}
