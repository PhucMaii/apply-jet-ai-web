import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
	extractJDKeywords,
	matchKeywords,
	textHasSkill,
} from "@/lib/ats-keywords"

describe("exact skill matching", () => {
	it("does not treat JavaScript as TypeScript", () => {
		assert.equal(textHasSkill("Skills: JavaScript, React", "TypeScript"), false)
		assert.equal(textHasSkill("Skills: TypeScript, React", "JavaScript"), false)
		assert.equal(textHasSkill("Skills: JavaScript, React", "JavaScript"), true)
	})

	it("does not treat JavaScript as Java", () => {
		assert.equal(textHasSkill("Built features in JavaScript", "Java"), false)
		assert.equal(textHasSkill("Built features in Java", "Java"), true)
	})

	it("leaves TypeScript missing when the resume only has JavaScript", () => {
		const keywords = extractJDKeywords(
			"Requirements:\nTypeScript, React, and Python",
		)
		const match = matchKeywords(
			keywords,
			"Skills: JavaScript, React, Python",
		)
		assert.deepEqual(
			match.matchedKeywords.map(({ term }) => term).sort(),
			["Python", "React"],
		)
		assert.equal(
			match.missingKeywords.some(({ term }) => term === "TypeScript"),
			true,
		)
	})

	it("does not treat JavaScript as Java in keyword matching", () => {
		const keywords = extractJDKeywords(
			"Requirements:\nJava, React, and Python",
		)
		const match = matchKeywords(
			keywords,
			"Skills: JavaScript, React, Python",
		)
		assert.equal(
			match.matchedKeywords.some(({ term }) => term === "Java"),
			false,
		)
		assert.equal(
			match.missingKeywords.some(({ term }) => term === "Java"),
			true,
		)
	})
})

describe("required skills", () => {
	it("treats skills under Responsibilities as requirements", () => {
		const keywords = extractJDKeywords(`
About the team
We build payments software.

Responsibilities
- Write TypeScript for the checkout flow
- Review React pull requests

Preferred
- GraphQL
`)
		const typescript = keywords.find(({ term }) => term === "TypeScript")
		const react = keywords.find(({ term }) => term === "React")
		const graphql = keywords.find(({ term }) => term === "GraphQL")
		assert.equal(typescript?.isRequired, true)
		assert.equal(react?.isRequired, true)
		assert.equal(graphql?.isRequired, false)
	})

	it("lists missing requirements before nice-to-haves", () => {
		const keywords = extractJDKeywords(`
Requirements
- TypeScript
- React

Nice to have
- GraphQL
- Docker
- Kubernetes
`)
		const match = matchKeywords(keywords, "Skills: React")
		const missing = match.missingKeywords.map(({ term, isRequired }) => ({
			term,
			isRequired,
		}))
		const firstPreferred = missing.findIndex(({ isRequired }) => !isRequired)
		const lastRequired = missing.findLastIndex(({ isRequired }) => isRequired)
		assert.equal(lastRequired < firstPreferred, true)
		assert.equal(missing[0]?.isRequired, true)
	})
})
