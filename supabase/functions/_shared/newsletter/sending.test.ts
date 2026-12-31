/**
 * Runs the real schedule against a local Supabase, with a stand-in for Mailgun.
 * It creates and deletes users, so never point it at production:
 *
 *   NEWSLETTER_TEST_URL=http://127.0.0.1:54321 NEWSLETTER_TEST_KEY=<service key> \
 *     deno test --allow-net --allow-env supabase/functions/_shared/newsletter
 */
import assert from "node:assert/strict"
import { createServiceClient } from "./client.ts"
import { type NewsletterConfig, readNewsletterConfig } from "./config.ts"
import { handleLink } from "./link.ts"
import { runNewsletter } from "./run.ts"

const url = Deno.env.get("NEWSLETTER_TEST_URL") ?? ""
const key = Deno.env.get("NEWSLETTER_TEST_KEY") ?? ""
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)

const OWNER = "owner@example.com"
const MONDAY = "2026-12-28"
const FRIDAY = "2027-01-01"
const POSTED_AT = "2026-12-22T18:00:00Z"
const DESCRIPTION = `<p>${"We build useful software with Python. ".repeat(12)}</p>`

const testConfig: NewsletterConfig = {
	...readNewsletterConfig(() => undefined),
	testEmail: OWNER,
	mailingAddress: "PO Box 1, Vancouver BC",
	signingSecret: "a-test-secret-that-is-long-enough-to-pass",
	mailgunApiKey: "test",
	functionsUrl: "https://example.com/functions/v1",
}
const liveConfig: NewsletterConfig = { ...testConfig, isLive: true }

/** Local Vancouver time, written as the UTC moment it happens. */
const at = (date: string, hour: number, minute = 0) =>
	new Date(Date.parse(`${date}T00:00:00Z`) + ((hour + 7) * 60 + minute) * 60_000)

interface SentEmail {
	to: string
	subject: string
	text: string
	tag: string
}

/** Stands in for Mailgun and remembers what it was asked to send. */
function makeMailbox(answer: () => Response = () => Response.json({ id: "<1>" })) {
	const all: SentEmail[] = []
	const fetchImpl = ((_url: string, init: RequestInit) => {
		const form = init.body as FormData
		const read = (name: string) => String(form.get(name))
		all.push({
			to: read("to"),
			subject: read("subject"),
			text: read("text"),
			tag: read("o:tag"),
		})
		return Promise.resolve(answer())
	}) as typeof fetch
	const issues = () => all.filter(({ tag }) => /-(monday|friday)$/.test(tag))
	const previews = () => all.filter(({ tag }) => tag === "newsletter-preview")
	return { fetchImpl, issues, previews }
}

Deno.test({
	name: "sending",
	ignore: !isLocal || !key,
	sanitizeResources: false,
	sanitizeOps: false,
	fn: async (t) => {
		const supabase = createServiceClient(url, key)
		const must = <Data>(
			{ data, error }: { data: Data; error: { message: string } | null },
		): NonNullable<Data> => {
			assert.equal(error, null, error?.message)
			return data as NonNullable<Data>
		}

		async function reset() {
			must(await supabase.from("newsletter_issues").delete().neq("mode", "").select("id"))
			const { data } = await supabase.auth.admin.listUsers()
			for (const user of data.users) await supabase.auth.admin.deleteUser(user.id)
			must(await supabase.from("jobs").delete().gt("id", 0).select("id"))
			must(await supabase.from("companies").delete().gt("id", 0).select("id"))
			for (let i = 1; i <= 8; i++) {
				const company = must(
					await supabase.from("companies")
						.insert({ ats: "test", slug: `company-${i}`, name: `Company ${i}` })
						.select("id").single(),
				)
				must(
					await supabase.from("jobs").insert({
						company_id: company.id,
						ats: "test",
						external_id: `${i}`,
						title: "Junior Software Developer",
						location: "Toronto, ON, Canada",
						apply_url: `https://example.com/${i}`,
						description_html: DESCRIPTION,
						posted_at: POSTED_AT,
					}).select("id"),
				)
			}
		}

		async function addUser(email: string, status: string | null) {
			const { data } = await supabase.auth.admin.createUser({
				email,
				email_confirm: true,
			})
			assert.ok(data.user)
			const id = data.user.id
			if (status) {
				must(
					await supabase.from("newsletter_subscribers").insert({
						user_id: id,
						status,
						consent_source: "account",
						consented_at: new Date().toISOString(),
					}).select("user_id"),
				)
			}
			return id
		}

		const run = (
			config: NewsletterConfig,
			now: Date,
			mailbox: ReturnType<typeof makeMailbox>,
		) => runNewsletter({ supabase, config, now, fetchImpl: mailbox.fetchImpl })

		const getDeliveries = async () =>
			must(
				await supabase.from("newsletter_deliveries")
					.select("recipient, status, skip_reason, error, job_ids"),
			)
		const getIssue = async () =>
			must(
				await supabase.from("newsletter_issues")
					.select("id, status, sent_count, skip_reason, error").single(),
			)

		await t.step("test mode sends only to the test address", async () => {
			await reset()
			await addUser("subscribed@example.com", "subscribed")
			const mailbox = makeMailbox()
			assert.equal(await run(testConfig, at(MONDAY, 5), mailbox), "prepared 8")
			assert.equal(await run(testConfig, at(MONDAY, 7), mailbox), "ready")
			assert.equal(mailbox.previews().length, 1)
			assert.equal(mailbox.issues().length, 0)
			assert.equal(await run(testConfig, at(MONDAY, 8), mailbox), "sent")
			assert.deepEqual(mailbox.issues().map(({ to }) => to), [OWNER])
			assert.equal(mailbox.issues()[0].subject, "5 new junior jobs in Canada")
		})

		await t.step("only people who said yes get it, and only once", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			await addUser("no-answer@example.com", null)
			await addUser("not-confirmed@example.com", "pending")
			await addUser("left@example.com", "unsubscribed")
			await addUser("bounced@example.com", "bounced")
			await addUser("spam@example.com", "complained")
			const leavesLate = await addUser("leaves-late@example.com", "subscribed")
			const mailbox = makeMailbox()
			await run(liveConfig, at(MONDAY, 7), mailbox)

			// Leaves after the preview, just before sending.
			must(
				await supabase.from("newsletter_subscribers")
					.update({ status: "unsubscribed" }).eq("user_id", leavesLate)
					.select("user_id"),
			)
			await Promise.all([
				run(liveConfig, at(MONDAY, 8), mailbox),
				run(liveConfig, at(MONDAY, 8), mailbox),
				run(liveConfig, at(MONDAY, 8), mailbox),
			])
			await run(liveConfig, at(MONDAY, 8, 5), mailbox)
			await run(liveConfig, at(MONDAY, 7, 30), mailbox)
			assert.deepEqual(
				mailbox.issues().map(({ to }) => to),
				["yes@example.com"],
			)
			const issue = await getIssue()
			assert.equal(issue.status, "sent")
			assert.equal(issue.sent_count, 1)
			const late = (await getDeliveries()).find(({ recipient }) =>
				recipient === "leaves-late@example.com"
			)
			assert.equal(late?.skip_reason, "no_consent")
		})

		await t.step("the database refuses a second delivery", async () => {
			const issue = await getIssue()
			const { error } = await supabase.from("newsletter_deliveries").insert({
				issue_id: issue.id,
				recipient: "yes@example.com",
				status: "ready",
			})
			assert.equal(error?.code, "23505")
			const { error: issueError } = await supabase.from("newsletter_issues")
				.insert({ campaign: "monday", send_date: MONDAY, mode: "live" })
			assert.equal(issueError?.code, "23505")
		})

		await t.step("Friday does not repeat Monday's jobs", async () => {
			const monday = (await getDeliveries())
				.find(({ status }) => status === "sent")?.job_ids ?? []
			const mailbox = makeMailbox()
			await run(liveConfig, at(FRIDAY, 7), mailbox)
			await run(liveConfig, at(FRIDAY, 8), mailbox)
			assert.equal(mailbox.issues()[0].subject, "Skill of the week: Python")
			const friday = must(
				await supabase.from("newsletter_deliveries")
					.select("job_ids, newsletter_issues!inner(campaign)")
					.eq("newsletter_issues.campaign", "friday")
					.eq("status", "sent").single(),
			).job_ids
			assert.equal(friday.length, 3)
			assert.equal(
				friday.some((id: number) => monday.includes(id)),
				false,
			)
		})

		await t.step("a job that closes after the preview is left out", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			const mailbox = makeMailbox()
			await run(liveConfig, at(MONDAY, 7), mailbox)
			const [delivery] = await getDeliveries()
			const close = async (ids: number[]) =>
				must(
					await supabase.from("jobs").update({ is_active: false })
						.in("id", ids).select("id"),
				)
			await close(delivery.job_ids.slice(0, 1))
			await run(liveConfig, at(MONDAY, 8), mailbox)
			assert.equal(mailbox.issues()[0].subject, "4 new junior jobs in Canada")
			assert.equal(
				mailbox.issues()[0].text.includes(`/jobs/${delivery.job_ids[0]}?`),
				false,
			)
		})

		await t.step("the stop link needs a button press, then stops it", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			const mailbox = makeMailbox()
			await run(liveConfig, at(MONDAY, 7), mailbox)
			// Real sending happens on the day itself, so give the link a fresh date.
			const { signLink } = await import("./tokens.ts")
			const token = await signLink(
				{ action: "stop", id: (await getIssue()).id, expiresAt: Date.now() + 1e6 },
				liveConfig.signingSecret,
			)
			const context = { supabase, config: liveConfig }
			const link = `https://example.com/newsletter-link?token=${token}`
			await handleLink(new Request(link), context)
			assert.equal((await getIssue()).status, "ready")

			// A stop link used on the one-click unsubscribe address does nothing.
			const wrong = await handleLink(new Request(link, { method: "POST" }), context)
			assert.equal(wrong.status, 400)

			const stopped = await handleLink(
				new Request("https://example.com/newsletter-link", {
					method: "POST",
					body: JSON.stringify({ token, action: "stop" }),
				}),
				context,
			)
			assert.deepEqual(await stopped.json(), { result: "stopped" })
			await run(liveConfig, at(MONDAY, 8), mailbox)
			assert.equal(mailbox.issues().length, 0)
		})

		await t.step("one-click unsubscribe works at once, without sign-in", async () => {
			await reset()
			const id = await addUser("yes@example.com", "subscribed")
			const { signLink } = await import("./tokens.ts")
			const token = await signLink(
				{ action: "unsubscribe", id },
				liveConfig.signingSecret,
			)
			const response = await handleLink(
				new Request(`https://example.com/newsletter-link?token=${token}`, {
					method: "POST",
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					body: "List-Unsubscribe=One-Click",
				}),
				{ supabase, config: liveConfig },
			)
			assert.equal(response.status, 200)
			const mailbox = makeMailbox()
			await run(liveConfig, at(MONDAY, 7), mailbox)
			await run(liveConfig, at(MONDAY, 8), mailbox)
			assert.equal(mailbox.issues().length, 0)

			// Ticking the sign-up box later does not bring them back.
			const { data } = await supabase.rpc("newsletter_subscribe", {
				p_user_id: id,
				p_source: "signup",
				p_is_verified: true,
			})
			assert.equal(data, "unsubscribed")
		})

		await t.step("an unclear answer is recorded and never sent again", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			const mailbox = makeMailbox()
			await run(liveConfig, at(MONDAY, 7), mailbox)
			const broken = makeMailbox(() => new Response("oops", { status: 502 }))
			await run(liveConfig, at(MONDAY, 8), broken)
			await run(liveConfig, at(MONDAY, 8, 5), broken)
			assert.equal(broken.issues().length, 1)
			assert.equal((await getDeliveries())[0].status, "unknown")
		})

		await t.step("a busy Mailgun is tried again on the next run", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			await run(liveConfig, at(MONDAY, 7), makeMailbox())
			const busy = makeMailbox(() => new Response("", { status: 429 }))
			assert.equal(await run(liveConfig, at(MONDAY, 8), busy), "sending")
			const mailbox = makeMailbox()
			assert.equal(await run(liveConfig, at(MONDAY, 8, 5), mailbox), "sent")
			assert.equal(mailbox.issues().length, 1)
		})

		await t.step("a missing mailing address blocks sending", async () => {
			await reset()
			await addUser("yes@example.com", "subscribed")
			const config = { ...liveConfig, mailingAddress: "" }
			const mailbox = makeMailbox()
			await run(config, at(MONDAY, 7), mailbox)
			assert.match(mailbox.previews()[0].text, /BLOCKED/)
			await run(config, at(MONDAY, 8), mailbox)
			assert.equal(mailbox.issues().length, 0)
			assert.equal((await getIssue()).status, "failed")
		})

		await reset()
	},
})
