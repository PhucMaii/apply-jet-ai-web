import assert from "node:assert/strict"
import { findSkills } from "./job-skills.ts"
import {
	cleanCity,
	cleanCompanyName,
	isJuniorTitle,
	mergeCityCounts,
	minYearsRequired,
	needsOtherLanguage,
} from "./job-text.ts"

Deno.test("Montreal and Montréal are one city", () => {
	assert.deepEqual(
		mergeCityCounts([
			{ location: "Montreal, QC", count: 64 },
			{ location: "Montréal", count: 21 },
			{ location: "Toronto", count: 70 },
		]),
		[{ name: "Montreal", count: 85 }, { name: "Toronto", count: 70 }],
	)
})

Deno.test("countries, provinces and remote work are never a city", () => {
	for (
		const place of [
			"Canada", "Ontario", "British Columbia", "Québec", "Quebec", "QC",
			"Remote, Canada", "CA - Canada", "Canada/US", "United States", "", null,
		]
	) {
		assert.equal(cleanCity(place), null, String(place))
	}
	assert.equal(cleanCity("Québec City, QC"), "Quebec City")
	assert.equal(cleanCity("Ottawa Office"), "Ottawa")
	assert.equal(cleanCity("North Vancouver, BC"), "North Vancouver")
})

Deno.test("only junior titles count as junior", () => {
	for (
		const title of [
			"Associate Counsel", "Senior Associate", "Junior Program Manager",
			"Lead Intern Coordinator", "Principal Engineer", "Director, New Grads",
			"Internal Auditor",
		]
	) {
		assert.equal(isJuniorTitle(title), false, title)
	}
	for (const title of ["Junior Developer", "Marketing Intern", "Co-op Student"]) {
		assert.equal(isJuniorTitle(title), true, title)
	}
})

Deno.test("company names are readable", () => {
	assert.equal(cleanCompanyName(null, "REXEL1"), "Rexel")
	assert.equal(cleanCompanyName("REXEL1", "REXEL1"), "Rexel")
	assert.equal(
		cleanCompanyName(null, "UniversityHealthNetwork"),
		"University Health Network",
	)
	assert.equal(cleanCompanyName("GitLab", "gitlab"), "GitLab")
	assert.equal(cleanCompanyName(null, "top-hat"), "Top Hat")
	assert.equal(cleanCompanyName("1-800-GOT-JUNK?", "gotjunk"), "1-800-GOT-JUNK?")
	assert.equal(cleanCompanyName(null, null), null)
})

Deno.test("years of experience are read from digits and words", () => {
	assert.equal(minYearsRequired("At least five years of experience."), 5)
	assert.equal(minYearsRequired("1-3 years of experience in sales"), 1)
	assert.equal(minYearsRequired("0 to 2 years experience"), 0)
	assert.equal(
		minYearsRequired("For over 30 years, we have been working here."),
		null,
	)
	assert.equal(minYearsRequired("A fun team."), null)
})

Deno.test("skills are not confused with ordinary words", () => {
	assert.deepEqual(findSkills("You excel at teamwork en vue de grandir"), [])
	assert.deepEqual(findSkills("Excel and Python, python").sort(), [
		"Excel",
		"Python",
	])
})

Deno.test("a required second language is noticed, an optional one is not", () => {
	assert.equal(needsOtherLanguage("Agent", "Fluent in English and French."), true)
	assert.equal(needsOtherLanguage("Agent (Bilingual)", ""), true)
	assert.equal(
		needsOtherLanguage("Agent", "Fluent in French is an asset."),
		false,
	)
})
