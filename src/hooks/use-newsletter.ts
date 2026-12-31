import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/context/auth-context"
import {
	closeNewsletterBanner,
	NEWSLETTER_STATUS,
	subscribeToNewsletter,
	unsubscribeFromNewsletter,
	type NewsletterSource,
	type NewsletterStatus,
} from "@/lib/newsletter"
import { supabase } from "@/lib/supabase"

export interface NewsletterSubscription {
	status: NewsletterStatus
	isBannerClosed: boolean
}

const NOT_ASKED: NewsletterSubscription = {
	status: NEWSLETTER_STATUS.none,
	isBannerClosed: false,
}

/** The signed-in person's newsletter choice, and how to change it. */
export function useNewsletter() {
	const { user } = useAuth()
	const queryClient = useQueryClient()
	const userId = user?.id
	const queryKey = ["newsletter", userId]
	const refresh = () => queryClient.invalidateQueries({ queryKey })

	const query = useQuery({
		queryKey,
		enabled: Boolean(userId),
		queryFn: async (): Promise<NewsletterSubscription> => {
			if (!userId) return NOT_ASKED
			const { data, error } = await supabase
				.from("newsletter_subscribers")
				.select("status, banner_closed_at")
				.eq("user_id", userId)
				.maybeSingle()
			if (error) {
				console.error("Something went wrong loading email settings:", error)
				throw error
			}
			return data
				? {
						status: data.status as NewsletterStatus,
						isBannerClosed: data.banner_closed_at !== null,
					}
				: NOT_ASKED
		},
	})

	const subscribe = useMutation({
		mutationFn: (source: NewsletterSource) => subscribeToNewsletter(source),
		onSettled: refresh,
	})
	const unsubscribe = useMutation({
		mutationFn: unsubscribeFromNewsletter,
		onSettled: refresh,
	})
	const closeBanner = useMutation({
		mutationFn: closeNewsletterBanner,
		onSettled: refresh,
	})

	return { ...query, subscribe, unsubscribe, closeBanner }
}
