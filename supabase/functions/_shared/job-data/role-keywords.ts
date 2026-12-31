/**
 * Role families matched on job titles only (`|` separates whole-word
 * alternatives). Shared by the blog's role pages and the newsletter.
 */
export const ROLE_KEYWORDS = {
	software: {
		noun: "software engineering",
		titleKeyword:
			"software engineer|software engineering|software developer|developer|programmer|frontend|front-end|front end|backend|back-end|back end|full stack|full-stack|fullstack|SWE|mobile engineer|iOS engineer|Android engineer|web engineer|platform engineer|infrastructure engineer|DevOps|site reliability|SRE|QA engineer|test automation|security engineer|cloud engineer|machine learning engineer|ML engineer|AI engineer",
	},
	data: {
		noun: "data and analytics",
		titleKeyword:
			"data analyst|data scientist|data engineer|data science|data analytics|analytics|business intelligence|BI analyst|BI developer|business analyst|insights analyst|reporting analyst|quantitative analyst|statistician|machine learning scientist",
	},
	finance: {
		noun: "finance and accounting",
		titleKeyword:
			"finance|financial|accountant|accounting|accounts payable|accounts receivable|bookkeeper|bookkeeping|controller|FP&A|treasury|tax|payroll|auditor|audit|actuary|actuarial|billing|credit analyst|investment|CPA",
	},
	marketing: {
		noun: "marketing",
		titleKeyword:
			"marketing|marketer|brand manager|brand strategist|content strategist|content marketing|content writer|copywriter|SEO|SEM|social media|communications|public relations|PR manager|demand generation|growth marketing|lifecycle|email marketing|campaign manager|community manager",
	},
	sales: {
		noun: "sales",
		titleKeyword:
			"sales|account executive|business development|SDR|BDR|sales development|account manager|inside sales|territory manager|partnerships manager|channel manager|sales engineer|solutions consultant|pre-sales|presales",
	},
	support: {
		noun: "customer support",
		titleKeyword:
			"customer support|customer success|customer service|customer care|customer experience|client services|client support|support specialist|support agent|support engineer|support representative|technical support|help desk|helpdesk|service desk|call center|contact center|tier 1|tier 2",
	},
	design: {
		noun: "design",
		titleKeyword:
			"designer|design lead|product design|UX|UI|user experience|user interface|interaction design|visual design|graphic design|motion design|brand design|UX researcher|design systems|creative director|art director|illustrator",
	},
	operations: {
		noun: "operations and logistics",
		titleKeyword:
			"operations|logistics|supply chain|warehouse|fulfillment|fulfilment|procurement|purchasing|inventory|distribution|shipping|dispatcher|dispatch|transportation|fleet|planner|buyer|demand planning|document controller",
	},
} as const

export type RoleKey = keyof typeof ROLE_KEYWORDS
