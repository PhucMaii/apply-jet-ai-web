import { BuiltForCanadaSection } from "@/components/landing/built-for-canada-section"
import { ExperienceBulletsSection } from "@/components/landing/experience-bullets-section"
import { FaqSection } from "@/components/landing/faq-section"
import { FeaturesSection } from "@/components/landing/features-section"
import { FinalCta } from "@/components/landing/final-cta"
import { HeroSection } from "@/components/landing/hero-section"
import { HowItWorks } from "@/components/landing/how-it-works"
import { JobsPreviewSection } from "@/components/landing/jobs-preview-section"
import { PgwpFeatureSection } from "@/components/landing/pgwp-feature-section"
import { PricingSection } from "@/components/landing/pricing-section"
import { OfferProofSection } from "@/components/landing/offer-proof-section"
import { ResumeScoreSection } from "@/components/resume-score/resume-score-section"
import { TrustStrip } from "@/components/landing/trust-strip"
import { FEATURES } from "@/lib/features"

interface LandingPageContentProps {
	showPricing?: boolean
}

export function LandingPageContent({
	showPricing = true,
}: LandingPageContentProps) {
	return (
		<>
			<HeroSection />
			<TrustStrip />
			<ResumeScoreSection />
			<HowItWorks />
			<FeaturesSection />
			<JobsPreviewSection />
			{FEATURES.pgwp ? <PgwpFeatureSection /> : null}
			<ExperienceBulletsSection />
			{FEATURES.pgwp ? <BuiltForCanadaSection /> : null}
			<OfferProofSection />
			{showPricing ? <PricingSection /> : null}
			<FaqSection />
			<FinalCta />
		</>
	)
}
