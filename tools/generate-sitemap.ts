/**
 * Writes `dist/sitemap.xml` after `vite build`: static public pages, every
 * blog category that has posts, every blog post, and the live hiring pages
 * (including one URL per city for the daily city page).
 *
 * Run: tsx --tsconfig tsconfig.app.json tools/generate-sitemap.ts
 */
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { getAllBlogCategories, getAllBlogPosts } from "@/lib/blog"
import { HIRING_CITIES } from "@/lib/blog-hiring/config"
import { HIRING_PAGE_SLUG, HIRING_PAGES } from "@/lib/blog-hiring/pages"
import type { HiringCadence } from "@/lib/blog-hiring/types"
import {
	ROUTES,
	SITE_URL,
	blogCategoryPath,
	blogHiringCityPath,
	blogHiringPath,
	blogPostPath,
} from "@/lib/constants"

type ChangeFrequency = "daily" | "weekly" | "monthly"

interface SitemapEntry {
	path: string
	lastmod?: string
	changefreq?: ChangeFrequency
}

const OUTPUT_DIR = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../dist",
)

const STATIC_PATHS = [
	ROUTES.home,
	ROUTES.resumeScore,
	ROUTES.score,
	ROUTES.jobs,
	ROUTES.blog,
	ROUTES.support,
	ROUTES.privacy,
	ROUTES.terms,
] as const

const HIRING_CHANGE_FREQUENCY: Record<HiringCadence, ChangeFrequency> = {
	daily: "daily",
	twicePerWeek: "daily",
	threePerWeek: "daily",
	weekly: "weekly",
}

function buildBlogEntries(): SitemapEntry[] {
	const posts = getAllBlogPosts()
	const categoriesWithPosts = new Set(posts.map((post) => post.categorySlug))
	const categoryEntries = getAllBlogCategories()
		.filter((category) => categoriesWithPosts.has(category.slug))
		.map((category) => ({ path: blogCategoryPath(category.slug) }))
	const postEntries = posts.map((post) => ({
		path: blogPostPath(post.slug),
		lastmod: post.updatedAt ?? post.publishedAt,
		changefreq: "monthly" as const,
	}))
	return [...categoryEntries, ...postEntries]
}

function buildHiringEntries(): SitemapEntry[] {
	const pageEntries = HIRING_PAGES.map((page) => ({
		path: blogHiringPath(page.slug),
		changefreq: HIRING_CHANGE_FREQUENCY[page.cadence],
	}))
	const cityEntries = HIRING_CITIES.map((city) => ({
		path: blogHiringCityPath(HIRING_PAGE_SLUG.cityToday, city.slug),
		changefreq: "daily" as const,
	}))
	return [
		{ path: ROUTES.blogHiring, changefreq: "daily" },
		...pageEntries,
		...cityEntries,
	]
}

function toUrlXml({ path: entryPath, lastmod, changefreq }: SitemapEntry): string {
	const loc = new URL(entryPath, SITE_URL).toString()
	const lastmodXml = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""
	const changefreqXml = changefreq
		? `\n    <changefreq>${changefreq}</changefreq>`
		: ""
	return `  <url>\n    <loc>${loc}</loc>${lastmodXml}${changefreqXml}\n  </url>`
}

function main() {
	const entries: SitemapEntry[] = [
		...STATIC_PATHS.map((routePath) => ({ path: routePath })),
		...buildBlogEntries(),
		...buildHiringEntries(),
	]
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...entries.map(toUrlXml),
		"</urlset>",
		"",
	].join("\n")

	mkdirSync(OUTPUT_DIR, { recursive: true })
	writeFileSync(path.join(OUTPUT_DIR, "sitemap.xml"), xml)
	process.stdout.write(`sitemap.xml: ${entries.length} URLs\n`)
}

main()
