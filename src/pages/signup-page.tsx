import { useState, useEffect, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { Chrome, Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import { AuthFormCard, AuthFormDivider } from "@/components/auth/auth-form-card"
import { NewsletterOptInField } from "@/components/newsletter/newsletter-opt-in-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MarketingPageShell } from "@/components/layout/marketing-page-shell"
import { SiteHeader } from "@/components/layout/site-header"
import { useAuth } from "@/context/auth-context"
import {
	getOAuthRedirectUrl,
	markOAuthSignInPending,
} from "@/lib/auth-oauth"
import { APP_NAME, ROUTES } from "@/lib/constants"
import { rememberNewsletterOptIn, saveSignupOptIn } from "@/lib/newsletter"
import { describeSubscribeResult } from "@/lib/newsletter-copy"
import { getPostSignupPath } from "@/lib/resume-score/post-signup-path"
import { trackSignupCompleted, trackSignupStarted } from "@/lib/analytics"
import { supabase } from "@/lib/supabase"
import { PAGE_META } from "@/lib/page-meta"
import { useDocumentMeta } from "@/lib/use-document-meta"
import { useUser } from "../../hooks/useUser"

export function SignupPage() {
	const { user, isLoading, isConfigured } = useAuth()
	const { initialUserSetup } = useUser()
	const navigate = useNavigate()

	const [error, setError] = useState<string | null>(null)
	const [notice, setNotice] = useState<string | null>(null)
	const [pending, setPending] = useState(false)
	const [firstName, setFirstName] = useState("")
	const [lastName, setLastName] = useState("")
	const [email, setEmail] = useState("")
	const [password, setPassword] = useState("")
	const [isNewsletterOptIn, setIsNewsletterOptIn] = useState(false)
	useDocumentMeta(PAGE_META.signup)

	useEffect(() => {
		trackSignupStarted({ source: "signup_page" })
	}, [])

	if (!isConfigured) {
		return (
			<MarketingPageShell>
				<SiteHeader />
				<div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-landing-muted">
					Configure Supabase environment variables to enable authentication.
				</div>
			</MarketingPageShell>
		)
	}

	if (!isLoading && user) {
		return <Navigate to={getPostSignupPath()} replace />
	}

	async function handleOAuth(provider: "google") {
		setError(null)
		setNotice(null)
		setPending(true)
		trackSignupStarted({ source: "signup_page", method: "google" })
		try {
			markOAuthSignInPending(getPostSignupPath())
			rememberNewsletterOptIn(isNewsletterOptIn)
			const { error: oauthError } = await supabase.auth.signInWithOAuth({
				provider,
				options: { redirectTo: getOAuthRedirectUrl() },
			})
			if (oauthError) {
				console.error("Something went wrong, OAuth failed:", oauthError)
				setError(oauthError.message)
			}
		} catch (err) {
			console.error("Something went wrong, OAuth failed:", err)
			setError(err instanceof Error ? err.message : "Unexpected error.")
		} finally {
			setPending(false)
		}
	}

	async function handleEmailPasswordSignup(
		event: FormEvent<HTMLFormElement>,
	) {
		event.preventDefault()
		setError(null)
		setNotice(null)
		setPending(true)
		trackSignupStarted({ source: "signup_page", method: "email" })

		const trimmedFirstName = firstName.trim()
		const trimmedLastName = lastName.trim()
		const trimmedEmail = email.trim()
		const fullName = `${trimmedFirstName} ${trimmedLastName}`.trim()

		try {
			const { data: signUpData, error: signUpError } =
				await supabase.auth.signUp({
					email: trimmedEmail,
					password,
					options: {
						data: {
							first_name: trimmedFirstName,
							last_name: trimmedLastName,
							full_name: fullName,
						},
					},
				})

			if (signUpError) {
				console.error("Something went wrong, sign up failed:", signUpError)
				setError(signUpError.message)
				return
			}

			const newUserId = signUpData.user?.id
			if (!newUserId) {
				setError("Account created but user id is missing. Try logging in.")
				return
			}

			if (!signUpData.session) {
				const { error: signInError } =
					await supabase.auth.signInWithPassword({
						email: trimmedEmail,
						password,
					})

				if (signInError) {
					setNotice(
						"Account created. Check your email to confirm, then log in.",
					)
					setTimeout(() => {
						navigate(ROUTES.login)
					}, 1500)
					return
				}
			}

			if (isNewsletterOptIn) {
				void saveSignupOptIn().then((result) => {
					if (result) toast(describeSubscribeResult(result))
				})
			}

			await initialUserSetup({
				id: newUserId,
				email: trimmedEmail,
				full_name: fullName,
				first_name: trimmedFirstName,
				last_name: trimmedLastName,
			})

			trackSignupCompleted({ method: "email" })
			toast.success("Welcome! Let's set up your profile.")
			navigate(getPostSignupPath())
		} catch (err) {
			console.error("Something went wrong, sign up failed:", err)
			setError(err instanceof Error ? err.message : "Unexpected error.")
		} finally {
			setPending(false)
		}
	}

	return (
		<MarketingPageShell>
			<SiteHeader />
			<div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-24">
				<AuthFormCard
					eyebrow="Welcome"
					title={`Join ${APP_NAME}`}
					description="Build your resume free forever. Try AI that tailors it to any job description—plus cover letters and HR contacts when you're ready."
					footer={
						<p className="mt-6 text-center text-sm text-landing-muted">
							Already have an account?{" "}
							<Link
								to={ROUTES.login}
								className="font-semibold text-landing-primary hover:underline"
							>
								Log in
							</Link>
						</p>
					}
				>
					<form className="mt-6 space-y-4" onSubmit={handleEmailPasswordSignup}>
						<div className="grid gap-4 sm:grid-cols-2">
							<div className="space-y-2">
								<Label htmlFor="first-name">First name</Label>
								<Input
									id="first-name"
									name="firstName"
									autoComplete="given-name"
									placeholder="First name"
									value={firstName}
									onChange={(event) => setFirstName(event.target.value)}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="last-name">Last name</Label>
								<Input
									id="last-name"
									name="lastName"
									autoComplete="family-name"
									placeholder="Last name"
									value={lastName}
									onChange={(event) => setLastName(event.target.value)}
									required
								/>
							</div>
						</div>
						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<Input
								id="email"
								name="email"
								type="email"
								autoComplete="email"
								placeholder="you@example.com"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								required
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<Input
								id="password"
								name="password"
								type="password"
								autoComplete="new-password"
								placeholder="Create a password"
								minLength={8}
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								required
							/>
						</div>
						<NewsletterOptInField
							isChecked={isNewsletterOptIn}
							onChange={setIsNewsletterOptIn}
						/>
						<Button
							className="w-full gap-2 bg-landing-primary text-white hover:bg-landing-primary-hover"
							surface="light"
							type="submit"
							disabled={pending}
						>
							{pending ? <Loader2 className="size-4 animate-spin" /> : null}
							Create account
						</Button>
					</form>

					<AuthFormDivider />

					<div className="grid gap-2">
						<Button
							type="button"
							variant="secondary"
							surface="light"
							className="gap-2"
							disabled={pending}
							onClick={() => void handleOAuth("google")}
						>
							<Chrome className="size-4" aria-hidden />
							Continue with Google
						</Button>
					</div>

					{error ? (
						<p className="mt-4 text-sm text-destructive" role="alert">
							{error}
						</p>
					) : null}
					{notice ? (
						<p className="mt-4 text-sm text-emerald-700" role="status">
							{notice}
						</p>
					) : null}
				</AuthFormCard>
			</div>
		</MarketingPageShell>
	)
}
