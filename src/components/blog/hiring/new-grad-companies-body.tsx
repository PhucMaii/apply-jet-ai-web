import { NewGradCompaniesSection } from "@/components/blog/hiring/new-grad-companies-section"
import { COUNTRIES_CANADA_FIRST } from "@/lib/blog-hiring/regions"

export function NewGradCompaniesBody() {
	return (
		<>
			{COUNTRIES_CANADA_FIRST.map((country) => (
				<NewGradCompaniesSection key={country} country={country} />
			))}
		</>
	)
}
