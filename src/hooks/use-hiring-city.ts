import { useParams } from "react-router-dom"
import { getCityOfTheDay, getHiringCity } from "@/lib/blog-hiring/cities"
import { getEditionNumber, getEditionStart } from "@/lib/blog-hiring/editions"
import type { HiringCity } from "@/lib/blog-hiring/types"

/**
 * City from the `/blog/hiring/:hiringSlug/:citySlug` route, or today's
 * rotating city. `undefined` means the URL names a city we don't cover.
 */
export function useHiringCity(): HiringCity | undefined {
	const { citySlug } = useParams<{ citySlug?: string }>()
	if (citySlug) return getHiringCity(citySlug)
	return getCityOfTheDay(getEditionNumber(getEditionStart("daily")))
}
