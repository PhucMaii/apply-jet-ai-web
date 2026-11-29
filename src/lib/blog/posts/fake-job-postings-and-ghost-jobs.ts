import { BLOG_CATEGORY_SLUG, type BlogPost } from "@/lib/blog/types"

export const FAKE_JOBS_POST: BlogPost = {
	slug: "fake-job-postings-and-ghost-jobs",
	categorySlug: BLOG_CATEGORY_SLUG.jobSearch,
	title: "Fake Job Postings and Ghost Jobs: How to Tell What's Real",
	excerpt:
		"Some postings are scams. Others are real companies that aren't really hiring. Here's how to tell them apart in two minutes—before you hand over your time or your personal details.",
	seoTitle: "Fake Job Postings & Ghost Jobs: How to Spot Them | ApplyJet",
	seoDescription:
		"Learn the difference between job scams and ghost jobs, the red flags that give each away, and a two-minute check to run before you apply or share personal details.",
	publishedAt: "2026-11-28",
	readingMinutes: 7,
	tags: ["fake jobs", "ghost jobs", "job scams", "job search safety"],
	coverImage: "/blog/canada-job-market.png",
	coverImageAlt:
		"Browsing job listings on a laptop and phone during a job search",
	relatedSlugs: [
		"why-the-job-market-feels-so-hard",
		"how-many-jobs-to-apply-to-per-week",
		"entry-level-jobs-that-require-experience",
	],
	blocks: [
		{
			type: "paragraph",
			text: "Not every job posting is a job. Some are outright scams designed to take your money or your identity. Others come from real companies but aren't tied to a role anyone is actively filling. Both waste the one thing you can't get back during a job search: time.",
		},
		{
			type: "paragraph",
			text: "The good news is that each kind leaves fingerprints. Once you know what to look for, you can sort most postings in a couple of minutes.",
		},
		{ type: "heading", level: 2, text: "What is a ghost job?" },
		{
			type: "paragraph",
			text: "A ghost job is a real posting from a real employer for a role that isn't being actively filled. It might be an evergreen listing kept up to collect resumes, a role frozen after budget cuts, or a posting left open after someone internal was chosen. Applying isn't dangerous—it's just unlikely to go anywhere.",
		},
		{ type: "heading", level: 2, text: "What is a fake job posting?" },
		{
			type: "paragraph",
			text: "A fake job posting is a scam dressed up as a job. The goal is to get money, bank details or identity documents out of you, usually by moving fast and making you feel lucky to be chosen. Unlike ghost jobs, these are actively harmful, so treat any red flag below as a stop sign.",
		},
		{ type: "heading", level: 2, text: "Red flags of a job scam" },
		{
			type: "list",
			items: [
				"You're asked to pay for anything: training, a background check, equipment or a 'starter kit'.",
				"They send you a check to deposit and ask you to forward part of the money or buy equipment with it.",
				"The whole 'interview' happens over text or a chat app, with no video call and no named person on the hiring team.",
				"You get an offer without a real interview, or the pay is far above what similar roles list.",
				"They ask for your government ID number, bank login or a photo of your ID before a signed offer.",
				"The recruiter writes from a personal email address instead of the company's domain.",
				"There's heavy pressure to accept or reply today, and vague answers about the actual work.",
			],
		},
		{
			type: "callout",
			title: "One rule covers most scams",
			text: "A legitimate employer will never ask you to pay to get hired or to move money on their behalf. If money is flowing from you, walk away.",
		},
		{ type: "heading", level: 2, text: "Signs a posting might be a ghost job" },
		{
			type: "list",
			items: [
				"It has been open for months, or keeps getting reposted with a fresh date.",
				"The description is generic enough to fit any company—no team, product or manager mentioned.",
				"The company has recently announced a hiring freeze or layoffs in the same department.",
				"It says something like 'always accepting applications' or 'join our talent community'.",
				"Nobody from the company ever responds, even to strong, tailored applications.",
			],
		},
		{
			type: "paragraph",
			text: "None of these prove a posting is a ghost. Some companies genuinely hire for the same role all year. But if a listing shows three or four of these signs, give it a quick application at most and spend your real effort elsewhere.",
		},
		{ type: "heading", level: 2, text: "A two-minute check before you apply" },
		{
			type: "list",
			ordered: true,
			items: [
				"Find the same role on the company's own careers page. If it isn't there, be cautious.",
				"Check where the Apply button goes. Real postings usually lead to the company's site or a known applicant tracking system such as Greenhouse, Lever, Ashby, Workable or SmartRecruiters.",
				"Look at the posting date and whether it has been reposted. Fresh is better.",
				"Search the company name plus 'scam' or 'reviews' and skim the first page of results.",
				"Look up the recruiter or hiring manager on LinkedIn. A real person with a work history at that company is a good sign.",
			],
		},
		{
			type: "paragraph",
			text: "Every role in the [ApplyJet job board](/jobs) comes straight from a company's own applicant tracking system, so each listing is tied to a real employer and links to their official application. That takes care of the scam check—though you should still watch for ghost-job signs.",
		},
		{ type: "heading", level: 2, text: "What to do if a scammer contacts you" },
		{
			type: "paragraph",
			text: "Stop replying and don't send money or documents. If you already shared bank details or sent money, contact your bank right away. In the US you can report job scams to the Federal Trade Commission at [ReportFraud.ftc.gov](https://reportfraud.ftc.gov), and the FTC's guide to [job scams](https://consumer.ftc.gov/articles/job-scams) lists the latest tactics. Most other countries have a national fraud-reporting service that works the same way.",
		},
		{ type: "heading", level: 2, text: "How to protect your time from ghost jobs" },
		{
			type: "paragraph",
			text: "The simplest defense is to favor fresh postings. A role posted in the last few days is far more likely to have a hiring manager waiting on it than one that's been up since spring. Our [latest entry-level jobs](/blog/hiring/entry-level-jobs) and [new remote jobs](/blog/hiring/remote-jobs) pages only show roles from the past week.",
		},
		{
			type: "paragraph",
			text: "Then put your best work—a [tailored resume](/blog/how-to-tailor-your-resume-to-a-job-description) and a short note to the hiring team—into the postings that pass the check. A smaller number of real, well-aimed applications beats a large pile of hopeful ones. If you're not sure how many is enough, see [how many jobs to apply to per week](/blog/how-many-jobs-to-apply-to-per-week).",
		},
	],
}
