import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"
import { fileURLToPath } from "node:url"
import { ROUTES } from "@/lib/constants"
import { isMarketingRoute } from "@/lib/marketing-routes"
import { isPostSignupPath } from "@/lib/resume-score/post-signup-path"

const ROUTES_SOURCE = readFileSync(
	fileURLToPath(new URL("../routes.tsx", import.meta.url)),
	"utf8",
)

describe("score route", () => {
	it("opens the free score tool at /score", () => {
		assert.equal(ROUTES.score, "/score")
		assert.equal(isMarketingRoute("/score"), true)
		assert.equal(isPostSignupPath("/score"), true)
		assert.equal(
			ROUTES_SOURCE.includes(
				'path={ROUTES.score} element={<ResumeScorePage />}',
			),
			true,
		)
		assert.equal(
			ROUTES_SOURCE.includes("Navigate to={ROUTES.score}"),
			false,
		)
	})

	it("keeps UTM values on the score URL", () => {
		const incoming = new URL(
			"https://www.applyjetai.com/score?utm_source=newsletter&utm_medium=email",
		)
		assert.equal(incoming.pathname, ROUTES.score)
		assert.equal(incoming.searchParams.get("utm_source"), "newsletter")
		assert.equal(incoming.searchParams.get("utm_medium"), "email")
		assert.equal(
			ROUTES_SOURCE.includes("Navigate to={ROUTES.resumeScore}"),
			false,
		)
	})
})
