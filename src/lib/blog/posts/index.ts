import { getBlogCategory } from "@/lib/blog/categories"
import { AI_INTERVIEWS_POST } from "@/lib/blog/posts/ai-video-interviews-how-to-prepare"
import { TOOL_COMPARISON_POST } from "@/lib/blog/posts/applyjet-vs-simplify-vs-teal"
import { ATS_MYTHS_POST } from "@/lib/blog/posts/ats-myths-vs-facts"
import { ATS_RESUME_KEYWORDS_POST } from "@/lib/blog/posts/ats-resume-keywords-canada"
import { ATS_SCORING_2026_POST } from "@/lib/blog/posts/ats-scoring-2026"
import { CANADA_JOB_MARKET_POST } from "@/lib/blog/posts/canada-job-market-2026"
import { TECH_RECRUITERS_POST } from "@/lib/blog/posts/canadian-tech-recruiters"
import { ENTRY_LEVEL_EXPERIENCE_POST } from "@/lib/blog/posts/entry-level-jobs-that-require-experience"
import { FAKE_JOBS_POST } from "@/lib/blog/posts/fake-job-postings-and-ghost-jobs"
import { APPLICATIONS_PER_WEEK_POST } from "@/lib/blog/posts/how-many-jobs-to-apply-to-per-week"
import { RECRUITERS_AI_POST } from "@/lib/blog/posts/how-recruiters-use-ai-to-screen-resumes"
import { TAILOR_RESUME_POST } from "@/lib/blog/posts/how-to-tailor-your-resume-to-a-job-description"
import { PGWP_CALM_GUIDE_POST } from "@/lib/blog/posts/pgwp-explained-calmly"
import { AI_RESUME_POST } from "@/lib/blog/posts/should-you-use-ai-to-write-your-resume"
import { TOUGH_MARKET_POST } from "@/lib/blog/posts/why-the-job-market-feels-so-hard"
import type { BlogCategorySlug, BlogPost } from "@/lib/blog/types"
import { isVisibleBlogPost } from "@/lib/blog/visibility"

/** Single registry — add new posts here to publish. Every post is public. */
export const BLOG_POSTS: readonly BlogPost[] = [
	ATS_SCORING_2026_POST,
	TOOL_COMPARISON_POST,
	TECH_RECRUITERS_POST,
	CANADA_JOB_MARKET_POST,
	ATS_RESUME_KEYWORDS_POST,
	PGWP_CALM_GUIDE_POST,
	FAKE_JOBS_POST,
	TOUGH_MARKET_POST,
	APPLICATIONS_PER_WEEK_POST,
	TAILOR_RESUME_POST,
	ATS_MYTHS_POST,
	RECRUITERS_AI_POST,
	AI_INTERVIEWS_POST,
	AI_RESUME_POST,
	ENTRY_LEVEL_EXPERIENCE_POST,
]

function byNewest(a: BlogPost, b: BlogPost): number {
	return b.publishedAt.localeCompare(a.publishedAt)
}

export function getAllBlogPosts(): BlogPost[] {
	return BLOG_POSTS.filter(isVisibleBlogPost).sort(byNewest)
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
	const post = BLOG_POSTS.find((entry) => entry.slug === slug)
	if (!post || !isVisibleBlogPost(post)) return undefined
	return post
}

export function getBlogPostsByCategory(
	categorySlug: BlogCategorySlug,
): BlogPost[] {
	return BLOG_POSTS.filter(
		(post) =>
			post.categorySlug === categorySlug && isVisibleBlogPost(post),
	).sort(byNewest)
}

export function getRelatedBlogPosts(post: BlogPost, limit = 3): BlogPost[] {
	const fromSlugs = (post.relatedSlugs ?? [])
		.map((slug) => getBlogPostBySlug(slug))
		.filter((related): related is BlogPost => Boolean(related))

	if (fromSlugs.length >= limit) {
		return fromSlugs.slice(0, limit)
	}

	const fillers = getBlogPostsByCategory(post.categorySlug).filter(
		(candidate) =>
			candidate.slug !== post.slug &&
			!fromSlugs.some((related) => related.slug === candidate.slug),
	)

	return [...fromSlugs, ...fillers].slice(0, limit)
}

export function getBlogPostCategory(post: BlogPost) {
	return getBlogCategory(post.categorySlug)
}

export const BLOG_INDEX_META = {
	title: "ApplyJet Blog — Job Search, ATS Resumes & AI in Hiring",
	description:
		"Straight-talk guides for job seekers: tailoring your resume, beating the ATS, spotting fake jobs, AI in hiring, plus live data on who's hiring now.",
} as const
