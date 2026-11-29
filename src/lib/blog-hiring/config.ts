import { ROLE_CATEGORIES } from "@/lib/blog-hiring/roles"
import { HIRING_REGION, type HiringCity } from "@/lib/blog-hiring/types"

const { canada, us } = HIRING_REGION

/**
 * City pages, Canada first. `locationKeyword` lists the spellings seen in
 * postings; ambiguous names (Victoria, Hamilton, London) need the province.
 */
export const HIRING_CITIES: readonly HiringCity[] = [
	{ slug: "toronto", name: "Toronto", country: canada, locationKeyword: "Toronto" },
	{ slug: "vancouver", name: "Vancouver", country: canada, locationKeyword: "Vancouver|Burnaby" },
	{ slug: "montreal", name: "Montréal", country: canada, locationKeyword: "Montreal|Montréal|Laval" },
	{ slug: "ottawa", name: "Ottawa", country: canada, locationKeyword: "Ottawa|Gatineau" },
	{ slug: "calgary", name: "Calgary", country: canada, locationKeyword: "Calgary" },
	{ slug: "edmonton", name: "Edmonton", country: canada, locationKeyword: "Edmonton" },
	{ slug: "mississauga", name: "Mississauga", country: canada, locationKeyword: "Mississauga|Brampton|Oakville" },
	{
		slug: "kitchener-waterloo",
		name: "Kitchener-Waterloo",
		country: canada,
		locationKeyword: "Kitchener|Waterloo, ON|Waterloo, Ontario|Waterloo, Canada|Canada, Waterloo|Cambridge, ON",
	},
	{ slug: "winnipeg", name: "Winnipeg", country: canada, locationKeyword: "Winnipeg" },
	{
		slug: "quebec-city",
		name: "Québec City",
		country: canada,
		locationKeyword: "Quebec City|Québec City|Ville de Québec|Quebec, QC|Québec, QC",
	},
	{
		slug: "hamilton",
		name: "Hamilton",
		country: canada,
		locationKeyword: "Hamilton, ON|Hamilton, Ontario|Hamilton, Canada",
	},
	{ slug: "halifax", name: "Halifax", country: canada, locationKeyword: "Halifax" },
	{
		slug: "victoria",
		name: "Victoria",
		country: canada,
		locationKeyword: "Victoria, BC|Victoria, British Columbia|Victoria, Canada",
	},
	{
		slug: "london-ontario",
		name: "London, Ontario",
		country: canada,
		locationKeyword: "London, ON|London, Ontario|London, Canada",
	},
	{ slug: "saskatoon", name: "Saskatoon", country: canada, locationKeyword: "Saskatoon" },
	{ slug: "regina", name: "Regina", country: canada, locationKeyword: "Regina" },
	{ slug: "new-york", name: "New York", country: us, locationKeyword: "New York|NYC|Brooklyn" },
	{ slug: "san-francisco", name: "San Francisco", country: us, locationKeyword: "San Francisco" },
	{ slug: "seattle", name: "Seattle", country: us, locationKeyword: "Seattle|Bellevue|Redmond" },
	{ slug: "boston", name: "Boston", country: us, locationKeyword: "Boston|Cambridge, MA" },
	{ slug: "chicago", name: "Chicago", country: us, locationKeyword: "Chicago" },
	{ slug: "los-angeles", name: "Los Angeles", country: us, locationKeyword: "Los Angeles|Santa Monica|Culver City" },
	{ slug: "austin", name: "Austin", country: us, locationKeyword: "Austin" },
	{
		slug: "washington-dc",
		name: "Washington, DC",
		country: us,
		locationKeyword: "Washington, DC|Washington DC|Washington, D.C.|Washington D.C.|Arlington, VA",
	},
	{ slug: "denver", name: "Denver", country: us, locationKeyword: "Denver|Boulder" },
	{ slug: "atlanta", name: "Atlanta", country: us, locationKeyword: "Atlanta" },
	{ slug: "dallas", name: "Dallas", country: us, locationKeyword: "Dallas|Plano|Irving, TX" },
	{ slug: "miami", name: "Miami", country: us, locationKeyword: "Miami" },
]

/**
 * Well-known tech employers on the ATS platforms ApplyJet polls
 * (Greenhouse, Lever, Ashby, Workable, SmartRecruiters). FAANG companies run
 * their own career sites, so they are not in the jobs feed.
 */
export const TOP_TECH_COMPANIES = [
	{ slug: "openai", name: "OpenAI" },
	{ slug: "anthropic", name: "Anthropic" },
	{ slug: "stripe", name: "Stripe" },
	{ slug: "airbnb", name: "Airbnb" },
	{ slug: "figma", name: "Figma" },
	{ slug: "notion", name: "Notion" },
	{ slug: "coinbase", name: "Coinbase" },
	{ slug: "reddit", name: "Reddit" },
	{ slug: "pinterest", name: "Pinterest" },
	{ slug: "dropbox", name: "Dropbox" },
	{ slug: "robinhood", name: "Robinhood" },
	{ slug: "discord", name: "Discord" },
	{ slug: "ramp", name: "Ramp" },
	{ slug: "lyft", name: "Lyft" },
	{ slug: "cloudflare", name: "Cloudflare" },
	{ slug: "twilio", name: "Twilio" },
	{ slug: "gitlab", name: "GitLab" },
	{ slug: "plaid", name: "Plaid" },
	{ slug: "scaleai", name: "Scale AI" },
	{ slug: "shopify", name: "Shopify" },
	{ slug: "snowflake", name: "Snowflake" },
	{ slug: "gusto", name: "Gusto" },
	{ slug: "vercel", name: "Vercel" },
	{ slug: "airtable", name: "Airtable" },
	{ slug: "affirm", name: "Affirm" },
	{ slug: "chime", name: "Chime" },
	{ slug: "canva", name: "Canva" },
] as const

export const TOP_TECH_COMPANY_SLUGS = TOP_TECH_COMPANIES.map(
	(company) => company.slug,
)

/** `|` separates aliases counted as one skill (matched as whole words). */
export const TRACKED_SKILLS = [
	"SQL",
	"Python",
	"Excel",
	"Java",
	"JavaScript",
	"TypeScript",
	"React|React.js",
	"Node.js|NodeJS",
	"AWS|Amazon Web Services",
	"Azure",
	"Google Cloud|GCP",
	"Docker",
	"Kubernetes",
	"Git|GitHub",
	"Tableau",
	"Power BI",
	"Salesforce",
	"HubSpot",
	"Figma",
	"Machine Learning",
	"Generative AI|GenAI|LLM|LLMs",
	"Data Analysis|Data Analytics",
	"Project Management",
	"Agile|Scrum",
	"Customer Service",
	"Communication Skills|Communication",
	"Microsoft Office|MS Office",
	"C++",
	"Golang",
	"Spanish",
] as const

const EXTRA_ROLE_FAMILIES = [
	{ label: "Healthcare", keywords: "nurse|RN|medical|clinical|therapist|pharmacist" },
	{ label: "People & recruiting", keywords: "recruiter|recruiting|talent|HR|human resources" },
	{ label: "Retail & hospitality", keywords: "retail|store|restaurant|cashier|barista|chef|cook" },
] as const

/** Title keywords grouped into role families for the weekly report. */
export const ROLE_FAMILIES = [
	...ROLE_CATEGORIES.map((role) => ({
		label: role.label,
		keywords: role.titleKeyword,
	})),
	...EXTRA_ROLE_FAMILIES,
]

export const HIRING_QUERY_STALE_MS = 15 * 60 * 1000
