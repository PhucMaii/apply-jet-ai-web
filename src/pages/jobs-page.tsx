import {
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react"
import type { KeyboardEvent } from "react"
import { Loader2 } from "lucide-react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { JobDetailPanel } from "@/components/jobs/job-detail-panel"
import { JobUnavailable } from "@/components/jobs/job-unavailable"
import { JobFeedCard } from "@/components/jobs/job-feed-card"
import { JobsEmptyState } from "@/components/jobs/jobs-empty-state"
import { JobsFilters } from "@/components/jobs/jobs-filters"
import { JobsGuestBar } from "@/components/jobs/jobs-guest-bar"
import {
	JobDetailSkeleton,
	JobsListSkeleton,
} from "@/components/jobs/jobs-list-skeleton"
import { AppPageHeader } from "@/components/layout/app-page-header"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useJobById } from "@/hooks/use-job-by-id"
import { useJobsFeed } from "@/hooks/use-jobs-feed"
import { useSaveJobSearch } from "@/hooks/use-save-job-search"
import { useUserGeoLocation } from "@/hooks/use-user-geo-location"
import { useUserTargetRole } from "@/hooks/use-user-target-role"
import { APP_PAGE_CONTAINER } from "@/lib/app-nav"
import { jobDetailPath, ROUTES } from "@/lib/constants"
import { JOB_INTEREST_KIND, recordJobInterest } from "@/lib/job-interest"
import {
	JOBS_COPY,
	JOBS_SEARCH_DEBOUNCE_MS,
	type JobPostedWithin,
	type JobSort,
} from "@/lib/jobs-copy"
import { geoLocationFilterValue } from "@/lib/jobs-geo"
import { similarJobsQuery } from "@/lib/jobs-search"
import { JOBS_THEME } from "@/lib/jobs-theme"
import { isNewsletterVisit } from "@/lib/newsletter"
import { PAGE_META } from "@/lib/page-meta"
import { useDocumentMeta } from "@/lib/use-document-meta"
import { cn } from "@/lib/utils"

function parseJobIdParam(raw: string | undefined): number | null {
	if (!raw) return null
	const value = Number(raw)
	if (!Number.isFinite(value) || value <= 0) return null
	return Math.trunc(value)
}

export function JobsPage() {
	const navigate = useNavigate()
	const { search } = useLocation()
	useDocumentMeta(PAGE_META.jobs)
	const { jobId: jobIdParam } = useParams<{ jobId?: string }>()
	const paramJobId = parseJobIdParam(jobIdParam)

	const { user, isLoading: isAuthLoading } = useAuth()
	const {
		data: targetRole = null,
		isLoading: isLoadingTargetRole,
		isFetched: hasFetchedTargetRole,
	} = useUserTargetRole()
	const { data: geoLocation = null, isFetched: hasFetchedGeo } =
		useUserGeoLocation()

	/** `null` means “use profile target role once it loads.” */
	const [titleOverride, setTitleOverride] = useState<string | null>(null)
	/** `null` means “use detected geo city once it loads.” */
	const [locationOverride, setLocationOverride] = useState<string | null>(null)
	/** Typed searches wait for a pause. Buttons and saved defaults do not. */
	const [isTyping, setIsTyping] = useState(false)
	const [postedWithin, setPostedWithin] = useState<JobPostedWithin>("any")
	const [sort, setSort] = useState<JobSort>("relevant")

	const filtersReady =
		!isAuthLoading &&
		(user
			? hasFetchedTargetRole && !isLoadingTargetRole && hasFetchedGeo
			: hasFetchedGeo)

	const titleQuery = titleOverride ?? targetRole ?? ""
	const locationQuery =
		locationOverride ??
		(geoLocation ? geoLocationFilterValue(geoLocation) : "")

	const searchDelayMs = isTyping ? JOBS_SEARCH_DEBOUNCE_MS : 0
	const title = titleQuery.trim()
	const location = locationQuery.trim()
	const searchedTitle = useDebouncedValue(title, searchDelayMs)
	const searchedLocation = useDebouncedValue(location, searchDelayMs)
	const isSearchPending =
		title !== searchedTitle || location !== searchedLocation

	const {
		jobs,
		loading,
		loadingMore,
		loadError,
		hasMore,
		loadMore,
		refresh,
		setJobClicks,
	} = useJobsFeed({
		titleQuery: searchedTitle,
		locationQuery: searchedLocation,
		postedWithin,
		sort,
		geoLocation,
		enabled: filtersReady,
	})

	useSaveJobSearch({
		title: titleOverride === null ? "" : searchedTitle,
		location: locationOverride === null ? "" : searchedLocation,
		isReady: Boolean(user) && filtersReady && !loading && !isSearchPending,
	})

	const jobFromFeed = useMemo(() => {
		if (paramJobId == null) return null
		return jobs.find((job) => job.id === paramJobId) ?? null
	}, [jobs, paramJobId])

	const {
		data: fetchedJob = null,
		isLoading: isLoadingFetchedJob,
		isError: hasJobError,
		refetch: refetchJob,
	} = useJobById(paramJobId, paramJobId != null && !jobFromFeed)

	const selectedJob = useMemo(() => {
		if (paramJobId != null) {
			return jobFromFeed ?? fetchedJob ?? null
		}
		return jobs[0] ?? null
	}, [fetchedJob, jobFromFeed, jobs, paramJobId])

	const hasOpenedFromNewsletter = isNewsletterVisit(search)
	useEffect(() => {
		if (!user || paramJobId == null || !hasOpenedFromNewsletter) return
		void recordJobInterest({ kind: JOB_INTEREST_KIND.open, jobId: paramJobId })
	}, [user, paramJobId, hasOpenedFromNewsletter])

	/** Mobile list vs detail: URL with job id opens the detail pane. */
	const mobileShowDetail = paramJobId != null

	const hasActiveFilters = useMemo(
		() =>
			Boolean(titleQuery.trim()) ||
			Boolean(locationQuery.trim()) ||
			postedWithin !== "any" ||
			sort !== "relevant",
		[locationQuery, postedWithin, sort, titleQuery],
	)

	const clearJobSelection = useCallback(() => {
		if (paramJobId != null) {
			navigate(ROUTES.jobs, { replace: true })
		}
	}, [navigate, paramJobId])

	const handleTitleChange = useCallback(
		(value: string) => {
			setIsTyping(value !== "")
			setTitleOverride(value)
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handleLocationChange = useCallback(
		(value: string) => {
			setIsTyping(value !== "")
			setLocationOverride(value)
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handleLocationSelect = useCallback(
		(value: string) => {
			setIsTyping(false)
			setLocationOverride(value)
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handlePostedWithinChange = useCallback(
		(value: JobPostedWithin) => {
			setPostedWithin(value)
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handleSortChange = useCallback(
		(value: JobSort) => {
			setSort(value)
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handleClearFilters = useCallback(() => {
		setIsTyping(false)
		setTitleOverride("")
		setLocationOverride("")
		setPostedWithin("any")
		setSort("relevant")
		clearJobSelection()
	}, [clearJobSelection])

	const handleShowSimilar = useCallback(
		(jobTitle: string) => {
			setIsTyping(false)
			setTitleOverride(similarJobsQuery(jobTitle))
			clearJobSelection()
		},
		[clearJobSelection],
	)

	const handleOpenJob = useCallback(
		(jobId: number) => {
			if (!user) return
			void recordJobInterest({ kind: JOB_INTEREST_KIND.open, jobId })
		},
		[user],
	)

	const handleRetryJob = useCallback(() => {
		void refetchJob()
	}, [refetchJob])

	const handleBack = useCallback(() => {
		navigate(ROUTES.jobs)
		const jobId = selectedJob?.id
		if (jobId == null) return
		requestAnimationFrame(() => {
			document.getElementById(`job-option-${jobId}`)?.focus()
		})
	}, [navigate, selectedJob?.id])

	const handleListKeyDown = useCallback(
		(event: KeyboardEvent<HTMLDivElement>) => {
			if (!jobs.length) return
			const isNext = event.key === "ArrowDown" || event.key === "End"
			const isPrev = event.key === "ArrowUp" || event.key === "Home"
			if (!isNext && !isPrev) return
			event.preventDefault()

			const currentIndex = jobs.findIndex((job) => job.id === selectedJob?.id)
			let nextIndex = currentIndex < 0 ? 0 : currentIndex
			if (event.key === "ArrowDown") {
				nextIndex = Math.min(jobs.length - 1, currentIndex + 1)
			} else if (event.key === "ArrowUp") {
				nextIndex = Math.max(0, currentIndex - 1)
			} else if (event.key === "Home") {
				nextIndex = 0
			} else {
				nextIndex = jobs.length - 1
			}

			const next = jobs[nextIndex]
			if (!next) return
			navigate(jobDetailPath(next.id), { replace: true })
			const option = document.getElementById(`job-option-${next.id}`)
			option?.scrollIntoView({ block: "nearest" })
			if (option instanceof HTMLElement) option.focus()
		},
		[jobs, navigate, selectedJob?.id],
	)

	useEffect(() => {
		if (!mobileShowDetail) return
		if (window.matchMedia("(min-width: 1024px)").matches) return
		document.getElementById("job-detail-back")?.focus()
	}, [mobileShowDetail, selectedJob?.id])

	const isSignedIn = Boolean(user)
	const isInitialLoading = jobs.length === 0 && (!filtersReady || loading)
	const isUpdating = (loading || isSearchPending) && jobs.length > 0
	const showEmpty = !isInitialLoading && jobs.length === 0
	/** A linked job loads on its own, so it never waits for the full list. */
	const isDetailLoading =
		paramJobId == null
			? isInitialLoading
			: !selectedJob && (isLoadingFetchedJob || isInitialLoading)
	const isLinkedJobUnavailable =
		paramJobId != null && !selectedJob?.is_active

	const feed = (
		<div className="mt-5 flex flex-col gap-4">
			<div className={cn(mobileShowDetail && "max-lg:hidden")}>
				<JobsFilters
					titleQuery={titleQuery}
					locationQuery={locationQuery}
					postedWithin={postedWithin}
					sort={sort}
					resultCount={jobs.length}
					hasActiveFilters={hasActiveFilters}
					isSearching={isInitialLoading}
					isUpdating={isUpdating}
					onTitleChange={handleTitleChange}
					onLocationChange={handleLocationChange}
					onLocationSelect={handleLocationSelect}
					onPostedWithinChange={handlePostedWithinChange}
					onSortChange={handleSortChange}
					onClearFilters={handleClearFilters}
				/>
			</div>

			{showEmpty && !paramJobId ? (
				<JobsEmptyState
					hasActiveFilters={hasActiveFilters}
					onClearFilters={handleClearFilters}
					message={loadError}
					onRetry={refresh}
				/>
			) : (
				<section
					aria-label="Job results"
					aria-busy={loading || undefined}
					className={cn(
						JOBS_THEME.board,
						!isSignedIn && "lg:h-[calc(100dvh-22rem)]",
					)}
				>
					<div
						className={cn(
							JOBS_THEME.listPane,
							mobileShowDetail && "max-lg:hidden",
						)}
					>
						{isUpdating ? (
							<div
								className="h-0.5 shrink-0 overflow-hidden bg-brand-soft"
								aria-hidden
							>
								<div className="skeleton-shimmer h-full w-full" />
							</div>
						) : null}
						<div
							className={cn(
								JOBS_THEME.listScroll,
								"outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40",
							)}
							aria-label="Job list"
							tabIndex={0}
							onKeyDown={handleListKeyDown}
						>
							{isInitialLoading ? (
								<JobsListSkeleton />
							) : showEmpty ? (
								<div className="p-4">
									<JobsEmptyState
										hasActiveFilters={hasActiveFilters}
										onClearFilters={handleClearFilters}
										message={loadError}
										onRetry={refresh}
									/>
								</div>
							) : (
								jobs.map((job) => (
									<JobFeedCard
										key={job.id}
										job={job}
										onOpen={handleOpenJob}
										isSelected={
											paramJobId != null
												? job.id === paramJobId
												: job.id === selectedJob?.id
										}
									/>
								))
							)}
						</div>
						{hasMore && !isInitialLoading && !showEmpty ? (
							<div className="shrink-0 border-t border-hairline p-3">
								<Button
									type="button"
									variant="outline"
									className="w-full"
									onClick={loadMore}
									disabled={loadingMore || loading}
								>
									{loadingMore ? (
										<>
											<Loader2 className="animate-spin" aria-hidden />
											{JOBS_COPY.loadingMore}
										</>
									) : (
										JOBS_COPY.loadMore
									)}
								</Button>
							</div>
						) : null}
					</div>

					<div
						className={cn(
							JOBS_THEME.detailPane,
							!mobileShowDetail && "max-lg:hidden",
						)}
					>
						{isDetailLoading ? (
							<JobDetailSkeleton />
						) : isLinkedJobUnavailable ? (
							<JobUnavailable
								job={selectedJob}
								hasError={!selectedJob && hasJobError}
								onRetry={handleRetryJob}
								onShowSimilar={handleShowSimilar}
							/>
						) : (
							<JobDetailPanel
								job={selectedJob}
								showBack={mobileShowDetail}
								onBack={handleBack}
								reserveBottomNav={isSignedIn}
								onClicksChange={setJobClicks}
							/>
						)}
					</div>
				</section>
			)}
		</div>
	)

	if (!isSignedIn) {
		return (
			<div className="app-theme min-h-dvh bg-canvas text-ink">
				<JobsGuestBar />
				<div className={APP_PAGE_CONTAINER}>
					<AppPageHeader
						title={JOBS_COPY.pageTitle}
						description={JOBS_COPY.pageDescription}
					/>
					{feed}
				</div>
			</div>
		)
	}

	return (
		<div className={APP_PAGE_CONTAINER}>
			<AppPageHeader
				title={JOBS_COPY.pageTitle}
				description={JOBS_COPY.pageDescription}
			/>
			{feed}
		</div>
	)
}
