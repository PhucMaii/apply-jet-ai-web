import { ROLE_KEYWORDS } from "../../../supabase/functions/_shared/job-data/role-keywords.ts"

/**
 * Role families matched on job titles only (`|` separates whole-word
 * alternatives). Used by the role pages and the weekly report.
 */
export const ROLE_CATEGORIES = [
	{
		pageSlug: "software-engineering-jobs",
		label: "Software engineering",
		seoLabel: "Software Engineering",
		noun: "software engineering",
		titleKeyword: ROLE_KEYWORDS.software.titleKeyword,
		examples: "software developers, front-end, back-end, full-stack, mobile, DevOps, QA and machine learning engineers",
		relatedPostSlugs: [
			"how-to-tailor-your-resume-to-a-job-description",
			"how-recruiters-use-ai-to-screen-resumes",
			"ai-video-interviews-how-to-prepare",
		],
	},
	{
		pageSlug: "data-analytics-jobs",
		label: "Data & analytics",
		seoLabel: "Data & Analytics",
		noun: "data and analytics",
		titleKeyword: ROLE_KEYWORDS.data.titleKeyword,
		examples: "data analysts, data scientists, data engineers, business intelligence and business analysts",
		relatedPostSlugs: [
			"how-to-tailor-your-resume-to-a-job-description",
			"ats-myths-vs-facts",
			"entry-level-jobs-that-require-experience",
		],
	},
	{
		pageSlug: "finance-accounting-jobs",
		label: "Finance & accounting",
		seoLabel: "Finance & Accounting",
		noun: "finance and accounting",
		titleKeyword: ROLE_KEYWORDS.finance.titleKeyword,
		examples: "accountants, financial analysts, FP&A, payroll, tax, audit, treasury and bookkeeping roles",
		relatedPostSlugs: [
			"how-to-tailor-your-resume-to-a-job-description",
			"ats-myths-vs-facts",
			"fake-job-postings-and-ghost-jobs",
		],
	},
	{
		pageSlug: "marketing-jobs",
		label: "Marketing",
		seoLabel: "Marketing",
		noun: "marketing",
		titleKeyword: ROLE_KEYWORDS.marketing.titleKeyword,
		examples: "marketing coordinators and managers, content, SEO, social media, communications, brand and lifecycle roles",
		relatedPostSlugs: [
			"should-you-use-ai-to-write-your-resume",
			"how-to-tailor-your-resume-to-a-job-description",
			"how-many-jobs-to-apply-to-per-week",
		],
	},
	{
		pageSlug: "sales-jobs",
		label: "Sales",
		seoLabel: "Sales",
		noun: "sales",
		titleKeyword: ROLE_KEYWORDS.sales.titleKeyword,
		examples: "sales and business development reps (SDR/BDR), account executives, account managers and sales engineers",
		relatedPostSlugs: [
			"how-many-jobs-to-apply-to-per-week",
			"how-to-tailor-your-resume-to-a-job-description",
			"ai-video-interviews-how-to-prepare",
		],
	},
	{
		pageSlug: "customer-support-jobs",
		label: "Customer support & success",
		seoLabel: "Customer Support",
		noun: "customer support",
		titleKeyword: ROLE_KEYWORDS.support.titleKeyword,
		examples: "customer support and service reps, customer success managers, technical support and help desk roles",
		relatedPostSlugs: [
			"entry-level-jobs-that-require-experience",
			"fake-job-postings-and-ghost-jobs",
			"ai-video-interviews-how-to-prepare",
		],
	},
	{
		pageSlug: "design-jobs",
		label: "Design",
		seoLabel: "Design",
		noun: "design",
		titleKeyword: ROLE_KEYWORDS.design.titleKeyword,
		examples: "product, UX/UI, graphic, visual, motion and brand designers, plus UX researchers",
		relatedPostSlugs: [
			"ats-myths-vs-facts",
			"how-to-tailor-your-resume-to-a-job-description",
			"should-you-use-ai-to-write-your-resume",
		],
	},
	{
		pageSlug: "operations-logistics-jobs",
		label: "Operations & logistics",
		seoLabel: "Operations & Logistics",
		noun: "operations and logistics",
		titleKeyword: ROLE_KEYWORDS.operations.titleKeyword,
		examples: "operations coordinators and managers, logistics, supply chain, warehouse, procurement and inventory roles",
		relatedPostSlugs: [
			"why-the-job-market-feels-so-hard",
			"how-many-jobs-to-apply-to-per-week",
			"entry-level-jobs-that-require-experience",
		],
	},
] as const

export type RoleCategory = (typeof ROLE_CATEGORIES)[number]

export type RolePageSlug = RoleCategory["pageSlug"]
