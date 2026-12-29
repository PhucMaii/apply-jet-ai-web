import { LandingPageContent } from "@/components/landing/landing-page-content"
import { RedditAdsPixel } from "@/components/landing/reddit-ads-pixel"
import { MarketingPageShell } from "@/components/layout/marketing-page-shell"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { LandingCopyProvider } from "@/context/landing-copy-context"
import { ADS_LANDING_COPY } from "@/lib/ads-landing-copy"
import { applyLandingFeatureFlags } from "@/lib/landing-copy-features"
import { useRegisterVisitor } from "@/hooks/use-register-visitor"
import { useDocumentMeta } from "@/lib/use-document-meta"

/**
 * Paid-ad landing page (`/lp/ads`).
 * Free-everywhere messaging; regional copy is stripped when that flag is off.
 */
export function AdsLandingPage() {
	useDocumentMeta(applyLandingFeatureFlags(ADS_LANDING_COPY).meta)
	useRegisterVisitor()

	return (
		<LandingCopyProvider copy={ADS_LANDING_COPY}>
			<RedditAdsPixel />
			<MarketingPageShell className="flex flex-col">
				<SiteHeader />
				<main>
					<LandingPageContent showPricing={false} />
				</main>
				<SiteFooter />
			</MarketingPageShell>
		</LandingCopyProvider>
	)
}
