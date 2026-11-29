import { BLOG_AUTHOR } from "@/lib/blog/author"
import type { BlogPost } from "@/lib/blog/types"
import { SITE_NAME, SITE_URL, blogPostPath } from "@/lib/constants"

function toAbsoluteUrl(path: string): string {
	return new URL(path, SITE_URL).toString()
}

export function mapBlogPostToJsonLd(post: BlogPost): Record<string, unknown> {
	return {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.title,
		description: post.seoDescription,
		image: toAbsoluteUrl(post.coverImage),
		datePublished: post.publishedAt,
		dateModified: post.updatedAt ?? post.publishedAt,
		keywords: post.tags.join(", "),
		mainEntityOfPage: toAbsoluteUrl(blogPostPath(post.slug)),
		author: {
			"@type": "Person",
			name: BLOG_AUTHOR.name,
			jobTitle: BLOG_AUTHOR.role,
			url: BLOG_AUTHOR.linkedinUrl,
		},
		publisher: {
			"@type": "Organization",
			name: SITE_NAME,
			url: SITE_URL,
			logo: {
				"@type": "ImageObject",
				url: toAbsoluteUrl("/applyjet-mark.png"),
			},
		},
	}
}
