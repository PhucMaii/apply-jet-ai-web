import { Link } from "react-router-dom"
import { ROLE_CATEGORIES } from "@/lib/blog-hiring/roles"
import { blogHiringPath } from "@/lib/constants"

export function HiringRoleNav() {
	return (
		<nav aria-label="New jobs by field">
			<ul className="flex flex-wrap gap-2">
				{ROLE_CATEGORIES.map((role) => (
					<li key={role.pageSlug}>
						<Link
							to={blogHiringPath(role.pageSlug)}
							className="inline-block rounded-full border border-landing-border bg-landing-paper px-3 py-1.5 text-xs font-semibold text-landing-muted transition-colors hover:border-landing-primary/30 hover:text-landing-ink"
						>
							{role.label} jobs
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}
