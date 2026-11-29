import { useState, type FormEvent } from "react"
import { Link, Navigate, useLocation } from "react-router-dom"
import { Chrome, Loader2 } from "lucide-react"
import { AuthFormCard, AuthFormDivider } from "@/components/auth/auth-form-card"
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
import { supabase } from "@/lib/supabase"
import { PAGE_META } from "@/lib/page-meta"
import { useDocumentMeta } from "@/lib/use-document-meta"

export function LoginPage() {
	const { user, isLoading, isConfigured } = useAuth()
	const location = useLocation()
	const from =
		(location.state as { from?: string } | null)?.from ?? ROUTES.applications

	const [error, setError] = useState<string | null>(null)
	const [notice, setNotice] = useState<string | null>(null)
	const [pending, setPending] = useState(false)
	const [email, setEmail] = useState("")
	const [password, setPassword] = useState("")
	useDocumentMeta(PAGE_META.login)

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
		return <Navigate to={from} replace />
	}

	async function handleOAuth(provider: "google") {
		setError(null)
		setNotice(null)
		setPending(true)
		try {
			markOAuthSignInPending(from)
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

	async function handleEmailPasswordLogin(
		event: FormEvent<HTMLFormElement>,
	) {
		event.preventDefault()
		setError(null)
		setNotice(null)
		setPending(true)

		try {
			const { error: signInError } = await supabase.auth.signInWithPassword({
				email: email.trim(),
				password,
			})

			if (signInError) {
				console.error("Something went wrong, sign in failed:", signInError)
				setError(signInError.message)
				return
			}

			setNotice("Signed in successfully. Redirecting...")
		} catch (err) {
			console.error("Something went wrong, sign in failed:", err)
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
					eyebrow="Welcome back"
					title={`Log in to ${APP_NAME}`}
					description="Your free resume builder, AI-tailored applications, cover letters, and HR contacts—all in one place."
					footer={
						<p className="mt-6 text-center text-sm text-landing-muted">
							New here?{" "}
							<Link
								to={ROUTES.signup}
								className="font-semibold text-landing-primary hover:underline"
							>
								Create an account
							</Link>
						</p>
					}
				>
					<form className="mt-6 space-y-4" onSubmit={handleEmailPasswordLogin}>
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
								autoComplete="current-password"
								placeholder="Enter your password"
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								required
							/>
						</div>
						<Button
							className="w-full gap-2 bg-landing-primary text-white hover:bg-landing-primary-hover"
							surface="light"
							type="submit"
							disabled={pending}
						>
							{pending ? <Loader2 className="size-4 animate-spin" /> : null}
							Sign in with email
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
