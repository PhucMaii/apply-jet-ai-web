import { useState } from "react"
import { LandingSectionHeading } from "@/components/landing/landing-section-heading"
import { MatchReportPanel } from "@/components/resume-score/match-report-panel"
import { ResumeScoreForm } from "@/components/resume-score/resume-score-form"
import { useResumeScore } from "@/hooks/use-resume-score"
import {
	RESUME_SCORE_COPY,
	RESUME_SCORE_SECTION_ID,
} from "@/lib/resume-score/copy"
import type { ResumeScoreInput } from "@/types/resume-score"

const EMPTY_INPUT: ResumeScoreInput = {
	resumeFile: null,
	resumeText: "",
	jobDescription: "",
}

interface ResumeScoreSectionProps {
	headingLevel?: "h1" | "h2"
}

export function ResumeScoreSection({
	headingLevel = "h2",
}: ResumeScoreSectionProps) {
	const [input, setInput] = useState(EMPTY_INPUT)
	const {
		report,
		applicationId,
		errors,
		isScoring,
		saveStatus,
		score,
		startOver,
		retrySave,
	} = useResumeScore()

	function handleScoreAnother() {
		setInput((current) => ({ ...current, jobDescription: "" }))
		startOver()
	}

	return (
		<section
			id={RESUME_SCORE_SECTION_ID}
			className="scroll-mt-16 py-16 sm:py-24"
		>
			<div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
				<LandingSectionHeading
					as={headingLevel}
					eyebrow={RESUME_SCORE_COPY.eyebrow}
					title={RESUME_SCORE_COPY.title}
					description={RESUME_SCORE_COPY.description}
				/>
				<div className="mt-10">
					{report ? (
						<MatchReportPanel
							report={report}
							applicationId={applicationId}
							saveStatus={saveStatus}
							onRetrySave={retrySave}
							onScoreAnother={handleScoreAnother}
						/>
					) : (
						<ResumeScoreForm
							value={input}
							errors={errors}
							isScoring={isScoring}
							onChange={setInput}
							onSubmit={() => void score(input)}
						/>
					)}
				</div>
			</div>
		</section>
	)
}
