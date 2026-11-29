import { Link, Navigate, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { BlogArticleBody } from "@/components/blog/blog-article-body"
import { BlogAuthorByline } from "@/components/blog/blog-author-byline"
import { BlogCategoryChip } from "@/components/blog/blog-category-nav"
import { BlogPageShell } from "@/components/blog/blog-page-shell"
import { BlogPostCard } from "@/components/blog/blog-post-card"
import { BlogSignupCta } from "@/components/blog/blog-signup-cta"
import {
	getBlogPostBySlug,
	getBlogPostCategory,
	getRelatedBlogPosts,
} from "@/lib/blog"
import { ROUTES, blogCategoryPath } from "@/lib/constants"
import { mapBlogPostToJsonLd } from "@/lib/blog/structured-data"
import { useDocumentMeta } from "@/lib/use-document-meta"
import { useJsonLd } from "@/lib/use-json-ld"

function formatBlogDate(isoDate: string): string {
	const [year, month, day] = isoDate.split("-").map(Number)
	return new Date(year, month - 1, day).toLocaleDateString(undefined, {
		month: "long",
		day: "numeric",
		year: "numeric",
	})
}

export function BlogPostPage() {
	const { slug = "" } = useParams<{ slug: string }>()
	const post = getBlogPostBySlug(slug)
	const category = post ? getBlogPostCategory(post) : undefined
	const related = post ? getRelatedBlogPosts(post) : []

	useDocumentMeta({
		title: post?.seoTitle ?? "Blog | ApplyJet",
		description:
			post?.seoDescription ?? "Guides for job seekers.",
		image: post?.coverImage,
		type: post ? "article" : "website",
	})
	useJsonLd(post ? mapBlogPostToJsonLd(post) : null)

	if (!post) {
		return <Navigate to={ROUTES.blog} replace />
	}

	return (
		<BlogPageShell width="article">
			<nav className="flex flex-wrap items-center gap-2 text-sm text-landing-muted">
				<Link
					to={ROUTES.blog}
					className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-landing-primary"
				>
					<ArrowLeft className="size-3.5" aria-hidden />
					Blog
				</Link>
				{category ? (
					<>
						<span aria-hidden>/</span>
						<Link
							to={blogCategoryPath(category.slug)}
							className="font-medium transition-colors hover:text-landing-primary"
						>
							{category.shortName}
						</Link>
					</>
				) : null}
			</nav>

			<article className="mt-8">
				<header>
					<div className="flex flex-wrap items-center gap-2">
						{category ? <BlogCategoryChip category={category} /> : null}
						<span className="text-xs text-landing-muted">
							{formatBlogDate(post.publishedAt)} · {post.readingMinutes} min
							read
						</span>
					</div>
					<h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-landing-ink sm:text-4xl sm:leading-tight">
						{post.title}
					</h1>
					<p className="mt-4 text-base leading-relaxed text-landing-muted sm:text-lg">
						{post.excerpt}
					</p>
					<BlogAuthorByline className="mt-6" />
					<figure className="mt-8 overflow-hidden rounded-xl border border-landing-border">
						<img
							src={post.coverImage}
							alt={post.coverImageAlt}
							className="aspect-[16/9] w-full object-cover"
							decoding="async"
						/>
					</figure>
				</header>

				<div className="mt-10 border-t border-landing-border pt-10">
					<BlogArticleBody blocks={post.blocks} />
				</div>

				{post.tags.length > 0 ? (
					<ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
						{post.tags.map((tag) => (
							<li
								key={tag}
								className="rounded-full border border-landing-border bg-landing-sand/60 px-2.5 py-1 text-xs text-landing-muted"
							>
								{tag}
							</li>
						))}
					</ul>
				) : null}
			</article>

			<BlogSignupCta location="blog_post" />

			{related.length > 0 ? (
				<section className="mt-14" aria-labelledby="related-heading">
					<h2
						id="related-heading"
						className="font-display text-xl font-semibold text-landing-ink"
					>
						Keep reading
					</h2>
					<div className="mt-5 grid gap-4 sm:grid-cols-2">
						{related.map((item) => (
							<BlogPostCard key={item.slug} post={item} />
						))}
					</div>
				</section>
			) : null}
		</BlogPageShell>
	)
}
