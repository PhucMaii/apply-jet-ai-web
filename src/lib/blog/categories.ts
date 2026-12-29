import {
	BLOG_CATEGORY_SLUG,
	type BlogCategory,
	type BlogCategorySlug,
} from "@/lib/blog/types"
import { isVisibleBlogCategory } from "@/lib/blog/visibility"

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
	{
		slug: BLOG_CATEGORY_SLUG.atsResume,
		name: "ATS Resume",
		shortName: "ATS Resume",
		description:
			"How applicant tracking systems read resumes—and how to write so yours gets through.",
		seoTitle: "ATS Resume Guides for Job Seekers | ApplyJet Blog",
		seoDescription:
			"Practical ATS resume tips: keywords, formatting, and how to beat filters without sounding robotic.",
		icon: "fileSearch",
	},
	{
		slug: BLOG_CATEGORY_SLUG.canadaJobMarket,
		name: "Job Market in Canada",
		shortName: "Canada Jobs",
		description:
			"Hiring trends, industries hiring, and what the Canadian job search actually looks like right now.",
		seoTitle: "Canadian Job Market Insights | ApplyJet Blog",
		seoDescription:
			"Clear takes on the Canada job market—where demand is and how to apply smarter.",
		icon: "briefcase",
	},
	{
		slug: BLOG_CATEGORY_SLUG.pgwpGuide,
		name: "PGWP, Explained Calmly",
		shortName: "PGWP Guide",
		description:
			"Breathable, plain-language PGWP explainers—not legal advice. Timelines, documents, and what to do while you wait.",
		seoTitle: "PGWP Guide in Plain Language | ApplyJet Blog",
		seoDescription:
			"A calmer guide to Post-Graduation Work Permits in Canada: what it is, what to check with IRCC, and how to job hunt while you wait.",
		icon: "timer",
	},
	{
		slug: BLOG_CATEGORY_SLUG.techRecruiters,
		name: "What Canadian Tech Recruiters Want",
		shortName: "Tech Recruiters",
		description:
			"What Toronto, Vancouver, and remote Canadian tech teams actually scan for in the first six seconds.",
		seoTitle: "What Canadian Tech Recruiters Want | ApplyJet Blog",
		seoDescription:
			"How Canadian tech recruiters screen resumes: keywords, impact bullets, Canadian experience myths, and outreach that works.",
		icon: "users",
	},
	{
		slug: BLOG_CATEGORY_SLUG.toolComparison,
		name: "ApplyJet vs Simplify vs Teal",
		shortName: "Tool Comparison",
		description:
			"Honest side-by-sides of resume and job-application tools—so you can pick what fits your search.",
		seoTitle: "ApplyJet vs Simplify vs TealHQ | ApplyJet Blog",
		seoDescription:
			"Compare ApplyJet AI, Simplify, and Teal for resume building, job tracking, and job search workflows.",
		icon: "scale",
	},
	{
		slug: BLOG_CATEGORY_SLUG.jobSearch,
		name: "Job Search Strategy",
		shortName: "Job Search",
		description:
			"How to apply in a tough market: volume vs quality, spotting fake and ghost jobs, and getting past 'entry-level, 3 years required'.",
		seoTitle: "Job Search Strategy for a Tough Market | ApplyJet Blog",
		seoDescription:
			"Practical job search strategy: how many jobs to apply to, how to spot fake job postings and ghost jobs, and what still works when the market is tight.",
		icon: "compass",
	},
	{
		slug: BLOG_CATEGORY_SLUG.resumeTailoring,
		name: "Resume Tailoring",
		shortName: "Tailoring",
		description:
			"Step-by-step guides to tailoring your resume to each job description—fast, honest, and without keyword stuffing.",
		seoTitle: "How to Tailor Your Resume to Every Job | ApplyJet Blog",
		seoDescription:
			"Learn to tailor your resume to a job description in minutes: mirror the right keywords, rewrite bullets with results, and use AI without sounding generic.",
		icon: "target",
	},
	{
		slug: BLOG_CATEGORY_SLUG.aiHiring,
		name: "AI in Hiring",
		shortName: "AI in Hiring",
		description:
			"How recruiters and HR teams use AI to screen, interview and rank candidates—and how to show up well on the other side.",
		seoTitle: "AI in Hiring: How Recruiters Use AI Now | ApplyJet Blog",
		seoDescription:
			"How AI resume screening, AI interviews and recruiter tools work in 2026, what the rules say, and how job seekers can prepare without gaming the system.",
		icon: "sparkles",
	},
] as const

export function getAllBlogCategories(): BlogCategory[] {
	return BLOG_CATEGORIES.filter((category) =>
		isVisibleBlogCategory(category.slug),
	)
}

export function getBlogCategory(slug: string): BlogCategory | undefined {
	const category = BLOG_CATEGORIES.find((entry) => entry.slug === slug)
	if (!category || !isVisibleBlogCategory(category.slug)) return undefined
	return category
}

export function isBlogCategorySlug(slug: string): slug is BlogCategorySlug {
	return BLOG_CATEGORIES.some(
		(category) =>
			category.slug === slug && isVisibleBlogCategory(category.slug),
	)
}
