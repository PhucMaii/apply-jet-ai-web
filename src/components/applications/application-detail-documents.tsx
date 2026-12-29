import {
	ArrowLeft,
	ExternalLink,
	FileText,
	Loader2,
	Mail,
	MessageCircle,
	UserSearch,
} from "lucide-react"
import { Link } from "react-router-dom"
import { ApplicationsStatusBadge } from "@/components/applications/applications-status-badge"
import { Breadcrumb } from "@/components/layout/breadcrumb"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { APPLICATIONS_COPY } from "@/lib/applications-copy"
import type { ApplicationStatus } from "@/lib/application-status"
import { ROUTES } from "@/lib/constants"
import type {
	ApplicationDetailForm,
	GeneratedDocumentRow,
	RecruiterEmail,
} from "@/types/application-detail"
import { cn } from "@/lib/utils"
import GeneratedCoverLetterTab from "./generated-cover-letter-tab"
import FindHRTab from "./find-hr-tab"
import { ApplicationQaChatTab } from "./application-qa-chat-tab"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import { ResumeStudio } from "./resume-builder/resume-studio"
import { useProfilePage } from "@/hooks/use-profile-page"
import { PRO_FEATURE_GUARD_COPY } from "@/lib/pro-feature-guard-copy"
import { canUseHiringContacts } from "@/lib/user-usage"
import { useUserSubscription } from "@/hooks/use-user-subscription"
import ProFeatureGuard, { ProFeatureBadge } from "../pro-feature-guard"
import useUserUsage from "@/hooks/use-user-usage"
import { useMemo } from "react"
import type { AppResume, AppResumeBlock, AppResumeSection, CustomSectionBlockType } from "@/types/app-resume"
import type { TailorFeedbackPayload } from "@/types/tailor-feedback"

const DOCUMENT_TAB_TRIGGER = cn(
	"relative h-11 min-w-0 shrink-0 rounded-none border-b-2 border-transparent",
	"bg-transparent px-3 text-sm font-medium text-ink-subtle shadow-none",
	"transition-colors hover:text-ink",
	"focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40",
	"data-[state=active]:border-brand data-[state=active]:bg-transparent",
	"data-[state=active]:text-ink data-[state=active]:shadow-none",
	"sm:px-4",
)

interface ApplicationDetailDocumentsProps {
	form: ApplicationDetailForm
	status: ApplicationStatus
	createdAt: string
	generatedResume: GeneratedDocumentRow | null
	generatedCoverLetter: GeneratedDocumentRow | null
	recruiterEmails: RecruiterEmail[]
	refreshingDocuments?: boolean
	savingDetails?: boolean
	updatingStatus?: boolean
	isDeleting?: boolean
	appResume: AppResume | null
	/** Remount studio after AI tailor refetch so preview shows new content. */
	resumeSyncKey?: number
	onPatchForm: (patch: Partial<ApplicationDetailForm>) => void
	onSaveApplication: () => void
	onStatusChange: (status: ApplicationStatus) => void
	onDelete?: (applicationId: string) => Promise<{
		success: boolean
		message: string
	}>
	refetchApplication: () => void
	onSaveAppResumeBlock: (block: AppResumeBlock) => Promise<void>
	onSaveAppResumeSectionDisplayName: (input: {
		sectionId: string
		displayName: string
	}) => Promise<void>
	onSaveAppResumeSectionOrder: (
		orderedSections: Array<{ sectionId: string; sortKey: number }>,
	) => Promise<void>
	onSaveAppResumeBlockOrder: (
		orderedBlocks: Array<{ blockId: string; sortKey: number }>,
	) => Promise<void>
	onCreateSkillCategory: (input: {
		appResumeId: string
		sectionId: string
		sortKey: number
		name?: string
	}) => Promise<AppResumeBlock>
	onCreateSummaryBlock: (input: {
		appResumeId: string
		sectionId: string
		sortKey?: number
	}) => Promise<AppResumeBlock>
	onEnsureSkillsSection: (input: {
		appResumeId: string
		sortKey: number
	}) => Promise<AppResumeSection>
	onCreateCustomSection: (input: {
		appResumeId: string
		displayName: string
		sortKey: number
		blockType: CustomSectionBlockType
	}) => Promise<AppResumeSection>
	onCreateCustomBlock: (input: {
		appResumeId: string
		sectionId: string
		sortKey: number
		blockType: CustomSectionBlockType
	}) => Promise<AppResumeBlock>
	onDeleteAppResumeBlock: (blockId: string) => Promise<void>
	onDeleteAppResumeSection: (sectionId: string) => Promise<void>
	tailorFeedback?: unknown
	onTailorFeedbackChange?: (feedback: TailorFeedbackPayload) => void
}

export function ApplicationDetailDocuments({
	form,
	status,
	createdAt,
	generatedCoverLetter,
	recruiterEmails,
	refreshingDocuments = false,
	savingDetails = false,
	updatingStatus = false,
	isDeleting = false,
	appResume,
	resumeSyncKey = 0,
	onPatchForm,
	onSaveApplication,
	onStatusChange,
	onDelete,
	refetchApplication,
	onSaveAppResumeBlock,
	onSaveAppResumeSectionDisplayName,
	onSaveAppResumeSectionOrder,
	onSaveAppResumeBlockOrder,
	onCreateSkillCategory,
	onCreateSummaryBlock,
	onEnsureSkillsSection,
	onCreateCustomSection,
	onCreateCustomBlock,
	onDeleteAppResumeBlock,
	onDeleteAppResumeSection,
	tailorFeedback,
	onTailorFeedbackChange,
}: ApplicationDetailDocumentsProps) {
	const { resumeText, loading: isProfileLoading } = useProfilePage()
	const { plan } = useUserSubscription()
	const { usage } = useUserUsage()
	const isPro = plan === "pro"
	const hasHiringContacts = canUseHiringContacts({ isPro, usage })

	const isGuardResume = useMemo(() => {
		if (!usage) return false
		return usage.resume_generations_used >= usage.resume_generations_limit
	}, [usage])
	const isGuardCoverLetter = useMemo(() => {
		if (!usage) return false
		return usage.cover_letters_used >= usage.cover_letters_limit
	}, [usage])

	const pageTitle = useMemo(() => {
		const role = form.jobTitle.trim() || "Untitled role"
		const company = form.companyName.trim() || "Company"
		return `${role} at ${company}`
	}, [form.companyName, form.jobTitle])

	const jobPostingUrl = form.jobUrl.trim()

	return (
		<section
			className={cn(
				"relative flex min-h-0 flex-1 flex-col",
				refreshingDocuments && "opacity-90",
			)}
			aria-busy={refreshingDocuments}
		>
			{refreshingDocuments ? (
				<div
					className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center"
					aria-hidden
				>
					<span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-neutral-600 shadow-sm">
						<Loader2 className="size-3.5 animate-spin text-primary" />
						Updating documents…
					</span>
				</div>
			) : null}

			<header className="shrink-0 border-b border-hairline bg-surface">
				<div className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
					<Link
						to={ROUTES.applications}
						className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 md:hidden"
						aria-label="Back to applications"
					>
						<ArrowLeft className="size-4" aria-hidden />
					</Link>
					<div className="min-w-0 flex-1">
						<Breadcrumb
							className="hidden md:block"
							items={[
								{ label: APPLICATIONS_COPY.title, href: ROUTES.applications },
								{ label: pageTitle },
							]}
						/>
						<p className="truncate font-display text-base font-semibold text-ink md:hidden">
							{pageTitle}
						</p>
					</div>
					{jobPostingUrl ? (
						<Button variant="outline" size="sm" className="shrink-0" asChild>
							<a
								href={jobPostingUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								<span className="hidden sm:inline">
									{APPLICATIONS_COPY.viewPosting}
								</span>
								<span className="sm:hidden">Posting</span>
								<ExternalLink className="size-3.5" aria-hidden />
							</a>
						</Button>
					) : null}
					<ApplicationsStatusBadge status={status} className="shrink-0" />
				</div>
			</header>

			<Tabs
				defaultValue="resume"
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="shrink-0 border-b border-hairline bg-surface px-3 sm:px-5">
					<TabsList
						className={cn(
							"h-auto w-full justify-start gap-0 rounded-none bg-transparent p-0",
							"overflow-x-auto",
						)}
					>
						<TabsTrigger
							value="resume"
							className={DOCUMENT_TAB_TRIGGER}
						>
							<FileText className="size-4 shrink-0 opacity-80" aria-hidden />
							<span className="ml-2">Resume</span>
							{isGuardResume ? <ProFeatureBadge /> : null}
						</TabsTrigger>
						<TabsTrigger
							value="cover"
							className={DOCUMENT_TAB_TRIGGER}
						>
							<Mail className="size-4 shrink-0 opacity-80" aria-hidden />
							<span className="hidden min-[420px]:inline ml-2">Cover letter</span>
							<span className="min-[420px]:hidden">Cover</span>
							{isGuardCoverLetter ? <ProFeatureBadge /> : null}
						</TabsTrigger>
						<TabsTrigger
							value="hr-email"
							className={DOCUMENT_TAB_TRIGGER}
						>
							<UserSearch className="size-4 shrink-0 opacity-80" aria-hidden />
							<span className="hidden min-[420px]:inline ml-2">HR contacts</span>
							<span className="min-[420px]:hidden">HR</span>
							{!hasHiringContacts ? <ProFeatureBadge /> : null}
						</TabsTrigger>
						<TabsTrigger
							value="qa"
							className={DOCUMENT_TAB_TRIGGER}
						>
							<MessageCircle className="size-4 shrink-0 opacity-80" aria-hidden />
							<span className="hidden min-[420px]:inline ml-2">
								{APPLICATION_QA_COPY.tabFull}
							</span>
							<span className="min-[420px]:hidden">
								{APPLICATION_QA_COPY.tab}
							</span>
						</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent
					value="resume"
					className="mt-0 flex h-full min-h-0 flex-1 flex-col overflow-hidden outline-none data-[state=inactive]:hidden"
				>
					<ProFeatureGuard
						isGuard={isGuardResume}
						className="flex h-full min-h-0 flex-1 flex-col"
					>
						<ResumeStudio
							form={form}
							status={status}
							createdAt={createdAt}
							savingDetails={savingDetails}
							updatingStatus={updatingStatus}
							isDeleting={isDeleting}
							onPatchForm={onPatchForm}
							onSaveApplication={onSaveApplication}
							onStatusChange={onStatusChange}
							onDelete={onDelete}
							appResume={appResume}
							resumeSyncKey={resumeSyncKey}
							onSaveAppResumeBlock={onSaveAppResumeBlock}
							onSaveAppResumeSectionDisplayName={
								onSaveAppResumeSectionDisplayName
							}
							onSaveAppResumeSectionOrder={onSaveAppResumeSectionOrder}
							onSaveAppResumeBlockOrder={onSaveAppResumeBlockOrder}
							onCreateSkillCategory={onCreateSkillCategory}
							onCreateSummaryBlock={onCreateSummaryBlock}
							onEnsureSkillsSection={onEnsureSkillsSection}
							onCreateCustomSection={onCreateCustomSection}
							onCreateCustomBlock={onCreateCustomBlock}
							onDeleteAppResumeBlock={onDeleteAppResumeBlock}
							onDeleteAppResumeSection={onDeleteAppResumeSection}
							refetchApplication={refetchApplication}
							tailorFeedback={tailorFeedback}
							onTailorFeedbackChange={onTailorFeedbackChange}
						/>
					</ProFeatureGuard>
				</TabsContent>

				<TabsContent
					value="cover"
					className="mt-0 flex-1 overflow-y-auto outline-none data-[state=inactive]:hidden"
				>
					<div className="w-full max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
						<ProFeatureGuard isGuard={isGuardCoverLetter}>
							<GeneratedCoverLetterTab
								form={form}
								generatedCoverLetter={generatedCoverLetter ?? null}
								refetchApplication={refetchApplication}
								resumeText={resumeText}
							/>
						</ProFeatureGuard>
					</div>
				</TabsContent>

				<TabsContent
					value="qa"
					className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden outline-none data-[state=inactive]:hidden"
				>
					<ApplicationQaChatTab
						form={form}
						hasResume={Boolean(resumeText.trim() || appResume)}
						isResumeLoading={isProfileLoading}
					/>
				</TabsContent>

				<TabsContent
					value="hr-email"
					className="mt-0 flex-1 overflow-y-auto outline-none data-[state=inactive]:hidden"
				>
					<div className="w-full max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
						<ProFeatureGuard
							isGuard={!hasHiringContacts}
							featureName="HR contacts"
							description={PRO_FEATURE_GUARD_COPY.hiringDescription}
						>
							<FindHRTab
								recruiterEmails={recruiterEmails}
								form={form}
								refetchApplication={refetchApplication}
							/>
						</ProFeatureGuard>
					</div>
				</TabsContent>
			</Tabs>
		</section>
	)
}
