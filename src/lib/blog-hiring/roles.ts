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
		titleKeyword:
			"software engineer|software engineering|software developer|developer|programmer|frontend|front-end|front end|backend|back-end|back end|full stack|full-stack|fullstack|SWE|mobile engineer|iOS engineer|Android engineer|web engineer|platform engineer|infrastructure engineer|DevOps|site reliability|SRE|QA engineer|test automation|security engineer|cloud engineer|machine learning engineer|ML engineer|AI engineer",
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
		titleKeyword:
			"data analyst|data scientist|data engineer|data science|data analytics|analytics|business intelligence|BI analyst|BI developer|business analyst|insights analyst|reporting analyst|quantitative analyst|statistician|machine learning scientist",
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
		titleKeyword:
			"finance|financial|accountant|accounting|accounts payable|accounts receivable|bookkeeper|bookkeeping|controller|FP&A|treasury|tax|payroll|auditor|audit|actuary|actuarial|billing|credit analyst|investment|CPA",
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
		titleKeyword:
			"marketing|marketer|brand manager|brand strategist|content strategist|content marketing|content writer|copywriter|SEO|SEM|social media|communications|public relations|PR manager|demand generation|growth marketing|lifecycle|email marketing|campaign manager|community manager",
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
		titleKeyword:
			"sales|account executive|business development|SDR|BDR|sales development|account manager|inside sales|territory manager|partnerships manager|channel manager|sales engineer|solutions consultant|pre-sales|presales",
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
		titleKeyword:
			"customer support|customer success|customer service|customer care|customer experience|client services|client support|support specialist|support agent|support engineer|support representative|technical support|help desk|helpdesk|service desk|call center|contact center|tier 1|tier 2",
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
		titleKeyword:
			"designer|design lead|product design|UX|UI|user experience|user interface|interaction design|visual design|graphic design|motion design|brand design|UX researcher|design systems|creative director|art director|illustrator",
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
		titleKeyword:
			"operations|logistics|supply chain|warehouse|fulfillment|fulfilment|procurement|purchasing|inventory|distribution|shipping|dispatcher|dispatch|transportation|fleet|planner|buyer|demand planning",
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
