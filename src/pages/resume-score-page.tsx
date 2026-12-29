import { MarketingPageShell } from "@/components/layout/marketing-page-shell"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { ResumeScoreSection } from "@/components/resume-score/resume-score-section"
import { useRegisterVisitor } from "@/hooks/use-register-visitor"
import { PAGE_META } from "@/lib/page-meta"
import { useDocumentMeta } from "@/lib/use-document-meta"

export function ResumeScorePage() {
	useDocumentMeta(PAGE_META.resumeScore)
	useRegisterVisitor()

	return (
		<MarketingPageShell className="flex flex-col">
			<SiteHeader />
			<main className="flex-1">
				<ResumeScoreSection headingLevel="h1" />
			</main>
			<SiteFooter />
		</MarketingPageShell>
	)
}
