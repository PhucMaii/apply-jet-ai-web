import { HiringBarList } from "@/components/blog/hiring/hiring-bar-list"
import { HiringSection } from "@/components/blog/hiring/hiring-section"
import { HiringStatTile } from "@/components/blog/hiring/hiring-stat-tile"
import { SkillOfWeekJobs } from "@/components/blog/hiring/skill-of-week-jobs"
import {
	formatCount,
	formatShare,
	formatShareChange,
	getKeywordLabel,
	getShare,
} from "@/lib/blog-hiring/format"
import type { KeywordCount } from "@/lib/blog-hiring/types"

const RUNNER_UP_LIMIT = 5

interface SkillOfWeekDetailsProps {
	current: readonly KeywordCount[]
	previous: readonly KeywordCount[] | undefined
}

function getPreviousShare(
	previous: readonly KeywordCount[] | undefined,
	keyword: string,
): number | undefined {
	const match = previous?.find((count) => count.keyword === keyword)
	return match ? getShare(match.postingCount, match.sampleSize) : undefined
}

export function SkillOfWeekDetails({ current, previous }: SkillOfWeekDetailsProps) {
	const [winner, ...rest] = current
	const skill = getKeywordLabel(winner.keyword)
	const share = getShare(winner.postingCount, winner.sampleSize)
	const previousShare = getPreviousShare(previous, winner.keyword)

	return (
		<>
			<HiringSection title={`This week's skill: ${skill}`}>
				<div className="grid gap-4 sm:grid-cols-2">
					<HiringStatTile
						label="Named in new entry-level postings"
						value={formatShare(share)}
						detail={`${formatCount(winner.postingCount)} of the ${formatCount(winner.sampleSize)} newest postings last week`}
					/>
					<HiringStatTile
						label="Change vs the week before"
						value={
							previousShare === undefined
								? "…"
								: formatShareChange(share, previousShare)
						}
						detail="In percentage points"
					/>
				</div>
				<div className="mt-6 space-y-4 text-base leading-relaxed text-landing-ink/90">
					<p>
						If you have {skill} experience, say so in the exact words employers
						use: put “{skill}” in your skills section and in at least one
						experience bullet that shows what you did with it. A keyword on its
						own reads as a claim; a bullet with a result reads as proof.
					</p>
					<p>
						If you don't have it yet, a small, finished project beats a course
						certificate. Build one thing with {skill}, put it on GitHub or in a
						portfolio, and write the bullet: what you built, the tool, and a
						number.
					</p>
				</div>
			</HiringSection>

			{rest.length > 0 ? (
				<HiringSection title="Runners-up">
					<HiringBarList
						label="Other most-requested entry-level skills"
						items={rest.slice(0, RUNNER_UP_LIMIT).map((count) => {
							const runnerShare = getShare(count.postingCount, count.sampleSize)
							return {
								label: getKeywordLabel(count.keyword),
								value: runnerShare,
								valueLabel: formatShare(runnerShare),
							}
						})}
					/>
				</HiringSection>
			) : null}

			<SkillOfWeekJobs keyword={winner.keyword} />
		</>
	)
}
