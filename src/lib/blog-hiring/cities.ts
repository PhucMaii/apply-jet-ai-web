import { HIRING_CITIES } from "@/lib/blog-hiring/config"
import type { HiringCity } from "@/lib/blog-hiring/types"

export function getCityOfTheDay(editionNumber: number): HiringCity {
	return HIRING_CITIES[editionNumber % HIRING_CITIES.length]
}

export function getHiringCity(slug: string): HiringCity | undefined {
	return HIRING_CITIES.find((city) => city.slug === slug)
}
