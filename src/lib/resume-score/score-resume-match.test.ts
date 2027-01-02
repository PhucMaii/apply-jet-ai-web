import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { scoreResumeMatch } from "@/lib/resume-score/score-resume-match"

const RESUME = `
Alex Chen
alex@example.com
Experience
Junior Developer
Skills: React, Python
Education
Bachelor of Science
`

describe("score report order", () => {
	it("shows missing requirements before nice-to-haves", () => {
		const report = scoreResumeMatch({
			resumeText: RESUME,
			jobDescription: `
Requirements
- TypeScript
- React
- Python

Nice to have
- GraphQL
- Docker
`,
		})
		assert.ok(report)
		if (!report) return
		const keywordFixes = report.suggestions.filter(({ id }) =>
			id.startsWith("keyword-"),
		)
		const requiredIndex = keywordFixes.findIndex(({ detail }) =>
			detail.includes("requirement"),
		)
		const preferredIndex = keywordFixes.findIndex(({ detail }) =>
			detail.includes("nice-to-have"),
		)
		assert.equal(requiredIndex >= 0, true)
		assert.equal(preferredIndex >= 0, true)
		assert.equal(requiredIndex < preferredIndex, true)
		assert.equal(keywordFixes[0]?.detail.includes("requirement"), true)
	})
})
