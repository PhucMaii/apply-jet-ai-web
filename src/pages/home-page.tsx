import { LandingPageContent } from "@/components/landing/landing-page-content"
import { MarketingPageShell } from "@/components/layout/marketing-page-shell"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { useRegisterVisitor } from "@/hooks/use-register-visitor"
import { META } from "@/lib/constants"
import { useDocumentMeta } from "@/lib/use-document-meta"

export function HomePage() {
	useDocumentMeta(META)
	useRegisterVisitor()

	return (
		<MarketingPageShell className="flex flex-col">
			<SiteHeader />
			<main>
				<LandingPageContent showPricing />
			</main>
			<SiteFooter />
		</MarketingPageShell>
	)
}
