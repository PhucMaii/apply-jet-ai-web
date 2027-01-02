import { Loader2 } from "lucide-react"
import { Navigate, Route, Routes } from "react-router-dom"
import { AppLayout } from "@/components/layout/app-layout"
import { AdminRoute } from "@/components/layout/admin-route"
import { ProtectedRoute } from "@/components/layout/protected-route"
import { useAuth } from "@/context/auth-context"
import { ROUTES } from "@/lib/constants"
import { NEWSLETTER_LINK_ACTION } from "@/lib/newsletter"
import { HomePage } from "@/pages/home-page"
import { AdsLandingPage } from "@/pages/ads-landing-page"
import { ResumeScorePage } from "@/pages/resume-score-page"
import { LoginPage } from "@/pages/login-page"
import { SignupPage } from "@/pages/signup-page"
import { ApplicationsPage } from "@/pages/applications-page"
import { ApplicationCreatePage } from "@/pages/application-create-page"
import { ApplicationDetailPage } from "@/pages/application-detail-page"
import { JobsPage } from "@/pages/jobs-page"
import { ProfilePage } from "@/pages/profile-page"
import { NewsletterLinkPage } from "@/pages/newsletter-link-page"
import { PrivacyPage } from "@/pages/privacy-page"
import { TermsPage } from "@/pages/terms-page"
import { SupportPage } from "@/pages/support-page"
import { BlogPage } from "@/pages/blog-page"
import { BlogCategoryPage } from "@/pages/blog-category-page"
import { BlogPostPage } from "@/pages/blog-post-page"
import { BlogHiringIndexPage } from "@/pages/blog-hiring-index-page"
import { BlogHiringPage } from "@/pages/blog-hiring-page"
import { AuthCallbackPage } from "@/pages/auth-callback-page"
import { AdminOutreachLayout } from "@/pages/admin-outreach-layout"
import { AdminRedditContentPage } from "@/pages/admin-reddit-content-page"
import { AdminRedditOverviewPage } from "@/pages/admin-reddit-overview-page"
import { AdminRedditQueuePage } from "@/pages/admin-reddit-queue-page"

function JobsRoute() {
	const { user, isLoading } = useAuth()

	if (isLoading) {
		return (
			<div
				className="app-theme flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas"
				aria-busy="true"
				aria-live="polite"
			>
				<Loader2 className="size-8 animate-spin text-brand" aria-hidden />
				<span className="text-sm text-ink-muted">Loading session…</span>
			</div>
		)
	}

	if (!user) {
		return <JobsPage />
	}

	return (
		<AppLayout>
			<JobsPage />
		</AppLayout>
	)
}

export function AppRoutes() {
	return (
		<Routes>
			<Route path={ROUTES.home} element={<HomePage />} />
			<Route path={ROUTES.adsLanding} element={<AdsLandingPage />} />
			<Route path={ROUTES.resumeScore} element={<ResumeScorePage />} />
			<Route path={ROUTES.score} element={<ResumeScorePage />} />
			<Route path={ROUTES.login} element={<LoginPage />} />
			<Route path={ROUTES.signup} element={<SignupPage />} />
			<Route path={ROUTES.authCallback} element={<AuthCallbackPage />} />
			<Route
				path={ROUTES.newsletterUnsubscribe}
				element={
					<NewsletterLinkPage action={NEWSLETTER_LINK_ACTION.unsubscribe} />
				}
			/>
			<Route
				path={ROUTES.newsletterConfirm}
				element={<NewsletterLinkPage action={NEWSLETTER_LINK_ACTION.confirm} />}
			/>
			<Route
				path={ROUTES.newsletterStop}
				element={<NewsletterLinkPage action={NEWSLETTER_LINK_ACTION.stop} />}
			/>
			<Route
				path={ROUTES.newsletterFeedback}
				element={
					<NewsletterLinkPage action={NEWSLETTER_LINK_ACTION.feedback} />
				}
			/>
			<Route path={ROUTES.privacy} element={<PrivacyPage />} />
			<Route path={ROUTES.terms} element={<TermsPage />} />
			<Route path={ROUTES.support} element={<SupportPage />} />
			<Route path={ROUTES.blog} element={<BlogPage />} />
			<Route path={ROUTES.blogCategory} element={<BlogCategoryPage />} />
			<Route path={ROUTES.blogHiring} element={<BlogHiringIndexPage />} />
			<Route path={ROUTES.blogHiringPage} element={<BlogHiringPage />} />
			<Route path={ROUTES.blogHiringCityPage} element={<BlogHiringPage />} />
			<Route path={ROUTES.blogPost} element={<BlogPostPage />} />
			<Route
				path={ROUTES.applications}
				element={
					<ProtectedRoute>
						<AppLayout>
							<ApplicationsPage />
						</AppLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path={ROUTES.applicationCreate}
				element={
					<ProtectedRoute>
						<AppLayout>
							<ApplicationCreatePage />
						</AppLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path={ROUTES.applicationDetail}
				element={
					<ProtectedRoute>
						<AppLayout variant="workspace">
							<ApplicationDetailPage />
						</AppLayout>
					</ProtectedRoute>
				}
			/>
			<Route path={ROUTES.jobs} element={<JobsRoute />} />
			<Route path={ROUTES.jobDetail} element={<JobsRoute />} />
			<Route
				path={ROUTES.profile}
				element={
					<ProtectedRoute>
						<AppLayout>
							<ProfilePage />
						</AppLayout>
					</ProtectedRoute>
				}
			/>
			<Route
				path={ROUTES.adminRedditPosts}
				element={
					<AdminRoute>
						<AdminOutreachLayout />
					</AdminRoute>
				}
			>
				<Route index element={<AdminRedditOverviewPage />} />
				<Route path="queue" element={<AdminRedditQueuePage />} />
				<Route path="content" element={<AdminRedditContentPage />} />
			</Route>
			<Route
				path="/dashboard"
				element={<Navigate to={ROUTES.applications} replace />}
			/>
		</Routes>
	)
}
