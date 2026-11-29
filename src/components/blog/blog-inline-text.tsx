import { Link } from "react-router-dom"
import { isInternalHref, parseInlineLinks } from "@/lib/blog/inline-links"

const LINK_CLASS =
	"font-medium text-landing-primary underline underline-offset-4 decoration-landing-primary/40 transition-colors hover:decoration-landing-primary"

interface BlogInlineTextProps {
	text: string
}

export function BlogInlineText({ text }: BlogInlineTextProps) {
	return (
		<>
			{parseInlineLinks(text).map((segment) => {
				const key = `${segment.kind}-${segment.start}`
				if (segment.kind === "text") return <span key={key}>{segment.text}</span>
				if (isInternalHref(segment.href)) {
					return (
						<Link key={key} to={segment.href} className={LINK_CLASS}>
							{segment.text}
						</Link>
					)
				}
				return (
					<a
						key={key}
						href={segment.href}
						target="_blank"
						rel="noopener noreferrer"
						className={LINK_CLASS}
					>
						{segment.text}
					</a>
				)
			})}
		</>
	)
}
