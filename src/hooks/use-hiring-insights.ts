import { useQuery } from "@tanstack/react-query"
import {
	countHiringKeywords,
	countHiringSegments,
	listHiringJobs,
	listTopHiringCompanies,
	listTopHiringLocations,
	type CountKeywordsInput,
	type HiringAggregateInput,
	type ListHiringJobsInput,
	type SegmentCountsInput,
} from "@/lib/blog-hiring/api"
import { HIRING_QUERY_STALE_MS } from "@/lib/blog-hiring/config"

const HIRING_QUERY_KEY = "blog-hiring"

const HIRING_QUERY_OPTIONS = {
	staleTime: HIRING_QUERY_STALE_MS,
	refetchOnWindowFocus: false,
} as const

export function useHiringJobsQuery(input: ListHiringJobsInput) {
	return useQuery({
		queryKey: [HIRING_QUERY_KEY, "jobs", input],
		queryFn: () => listHiringJobs(input),
		...HIRING_QUERY_OPTIONS,
	})
}

export function useTopHiringCompaniesQuery(input: HiringAggregateInput) {
	return useQuery({
		queryKey: [HIRING_QUERY_KEY, "companies", input],
		queryFn: () => listTopHiringCompanies(input),
		...HIRING_QUERY_OPTIONS,
	})
}

export function useTopHiringLocationsQuery(input: HiringAggregateInput) {
	return useQuery({
		queryKey: [HIRING_QUERY_KEY, "locations", input],
		queryFn: () => listTopHiringLocations(input),
		...HIRING_QUERY_OPTIONS,
	})
}

export function useHiringKeywordCountsQuery(input: CountKeywordsInput) {
	return useQuery({
		queryKey: [HIRING_QUERY_KEY, "keywords", input],
		queryFn: () => countHiringKeywords(input),
		...HIRING_QUERY_OPTIONS,
	})
}

export function useHiringSegmentCountsQuery(input: SegmentCountsInput) {
	return useQuery({
		queryKey: [HIRING_QUERY_KEY, "segment-counts", input],
		queryFn: () => countHiringSegments(input),
		...HIRING_QUERY_OPTIONS,
	})
}
