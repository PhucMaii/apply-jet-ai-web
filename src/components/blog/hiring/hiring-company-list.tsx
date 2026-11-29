import type { HiringCompany } from "@/lib/blog-hiring/types"
import { formatCount } from "@/lib/blog-hiring/format"

interface HiringCompanyListProps {
	companies: readonly HiringCompany[]
}

function formatRoleCount(count: number): string {
	return `${formatCount(count)} new ${count === 1 ? "role" : "roles"}`
}

export function HiringCompanyList({ companies }: HiringCompanyListProps) {
	return (
		<ol className="divide-y divide-landing-border overflow-hidden rounded-xl border border-landing-border bg-landing-paper">
			{companies.map((company, index) => (
				<li key={company.name} className="flex gap-4 px-4 py-4 sm:px-5">
					<span
						className="mt-0.5 font-display text-lg font-semibold text-landing-primary/70 tabular-nums"
						aria-hidden
					>
						{index + 1}
					</span>
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-baseline justify-between gap-2">
							<h3 className="text-base font-semibold text-landing-ink">
								{company.name}
							</h3>
							<span className="text-sm font-semibold text-landing-primary tabular-nums">
								{formatRoleCount(company.postingCount)}
							</span>
						</div>
						{company.sampleTitles.length > 0 ? (
							<p className="mt-1.5 text-sm text-landing-muted">
								Including: {company.sampleTitles.join(" · ")}
							</p>
						) : null}
					</div>
				</li>
			))}
		</ol>
	)
}
