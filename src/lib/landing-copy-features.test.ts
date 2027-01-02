import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { applyLandingFeatureFlags } from "@/lib/landing-copy-features"
import { LANDING_COPY } from "@/lib/landing-copy"
import {
	HERO_JOB_EXAMPLE,
	HERO_REWRITE_EXAMPLE,
	HOW_IT_WORKS_REWRITE_EXAMPLE,
} from "@/lib/landing-examples"

const NUMBER_PATTERN = /\d+(?:\.\d+)?%?/g

function numbersIn(text: string): string[] {
	return text.match(NUMBER_PATTERN) ?? []
}

function assertNoNewNumbers(before: string, after: string) {
	const allowed = new Set(numbersIn(before))
	for (const value of numbersIn(after)) {
		assert.equal(
			allowed.has(value),
			true,
			`${value} is in the rewrite but not in the before text`,
		)
	}
}

describe("homepage audience and examples", () => {
	const copy = applyLandingFeatureFlags(LANDING_COPY)

	it("speaks to new grads on the homepage", () => {
		assert.equal(copy.hero.canadaMadeLabel, "For new grads applying right now")
		assert.equal(
			JSON.stringify(copy).toLowerCase().includes("international grad"),
			false,
		)
		assert.equal(
			JSON.stringify(copy).toLowerCase().includes("international"),
			false,
		)
	})

	it("uses a junior example", () => {
		assert.match(copy.experienceBullets.jobContext.role, /junior/i)
		assert.match(HERO_JOB_EXAMPLE.title, /junior/i)
		assert.match(HERO_REWRITE_EXAMPLE.role, /junior/i)
	})

	it("does not add numbers that were missing from the before text", () => {
		const before = copy.experienceBullets.tiers
			.filter(({ key }) => key !== "excellent")
			.flatMap(({ bullets }) => bullets)
			.join(" ")
		const after = copy.experienceBullets.tiers
			.find(({ key }) => key === "excellent")
			?.bullets.join(" ") ?? ""
		assertNoNewNumbers(before, after)
		assertNoNewNumbers(HERO_REWRITE_EXAMPLE.before, HERO_REWRITE_EXAMPLE.after)
		assertNoNewNumbers(
			HOW_IT_WORKS_REWRITE_EXAMPLE.before,
			HOW_IT_WORKS_REWRITE_EXAMPLE.after,
		)
	})
})
