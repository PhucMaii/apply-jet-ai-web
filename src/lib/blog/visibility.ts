import { FEATURES } from "@/lib/features"
import { BLOG_CATEGORY_SLUG, type BlogCategorySlug, type BlogPost } from "@/lib/blog/types"

export function isVisibleBlogCategory(slug: BlogCategorySlug): boolean {
	if (FEATURES.pgwp) return true
	return slug !== BLOG_CATEGORY_SLUG.pgwpGuide
}

export function isVisibleBlogPost(post: BlogPost): boolean {
	return isVisibleBlogCategory(post.categorySlug)
}
