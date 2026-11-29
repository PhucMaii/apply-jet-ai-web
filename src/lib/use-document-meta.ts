import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/constants"

type OgType = "website" | "article"

interface DocumentMetaInput {
	title: string
	description: string
	/** Site-relative image path or absolute URL. Defaults to the site share image. */
	image?: string
	type?: OgType
}

type HeadTag =
	| { kind: "meta"; attr: "name" | "property"; key: string }
	| { kind: "link"; rel: string }

function selectorFor(tag: HeadTag): string {
	return tag.kind === "meta"
		? `meta[${tag.attr}="${tag.key}"]`
		: `link[rel="${tag.rel}"]`
}

function valueAttr(tag: HeadTag): "content" | "href" {
	return tag.kind === "meta" ? "content" : "href"
}

function createHeadElement(tag: HeadTag): HTMLElement {
	if (tag.kind === "link") {
		const link = document.createElement("link")
		link.rel = tag.rel
		return link
	}
	const meta = document.createElement("meta")
	meta.setAttribute(tag.attr, tag.key)
	return meta
}

/** Sets a head tag's value and returns a function that restores the previous state. */
function setHeadTag(tag: HeadTag, value: string): () => void {
	const attr = valueAttr(tag)
	const existing = document.head.querySelector<HTMLElement>(selectorFor(tag))
	const element = existing ?? createHeadElement(tag)
	const previous = existing?.getAttribute(attr) ?? null

	element.setAttribute(attr, value)
	if (!existing) document.head.appendChild(element)

	return () => {
		if (previous === null) {
			element.remove()
			return
		}
		element.setAttribute(attr, previous)
	}
}

export function toAbsoluteUrl(pathOrUrl: string): string {
	return new URL(pathOrUrl, SITE_URL).toString()
}

function canonicalPath(pathname: string): string {
	if (pathname === "/") return pathname
	return pathname.replace(/\/+$/, "")
}

/**
 * Client-side title, description, canonical and social tags for SPA pages.
 * Restores previous values on unmount.
 */
export function useDocumentMeta({
	title,
	description,
	image = DEFAULT_OG_IMAGE,
	type = "website",
}: DocumentMetaInput) {
	const { pathname } = useLocation()

	useEffect(() => {
		const url = toAbsoluteUrl(canonicalPath(pathname))
		const imageUrl = toAbsoluteUrl(image)
		const previousTitle = document.title
		document.title = title

		const restoreFns = [
			setHeadTag({ kind: "meta", attr: "name", key: "description" }, description),
			setHeadTag({ kind: "link", rel: "canonical" }, url),
			setHeadTag({ kind: "meta", attr: "property", key: "og:title" }, title),
			setHeadTag(
				{ kind: "meta", attr: "property", key: "og:description" },
				description,
			),
			setHeadTag({ kind: "meta", attr: "property", key: "og:url" }, url),
			setHeadTag({ kind: "meta", attr: "property", key: "og:type" }, type),
			setHeadTag({ kind: "meta", attr: "property", key: "og:image" }, imageUrl),
			setHeadTag({ kind: "meta", attr: "name", key: "twitter:title" }, title),
			setHeadTag(
				{ kind: "meta", attr: "name", key: "twitter:description" },
				description,
			),
			setHeadTag({ kind: "meta", attr: "name", key: "twitter:image" }, imageUrl),
		]

		return () => {
			document.title = previousTitle
			restoreFns.forEach((restore) => restore())
		}
	}, [title, description, image, type, pathname])
}
