import { useEffect, useRef, useState } from "react"
import { useAuth } from "@/context/auth-context"
import { supabase } from "@/lib/supabase"

/**
 * Resolves `users.is_admin` for the signed-in user.
 * Does not re-enter a loading state on token refresh for the same user id,
 * so AdminRoute does not unmount and wipe scroll/UI state.
 */
export function useIsAdmin() {
	const { user, isLoading: isAuthLoading } = useAuth()
	const [isAdmin, setIsAdmin] = useState(false)
	const [isLoading, setIsLoading] = useState(true)
	const checkedUserIdRef = useRef<string | null>(null)

	const userId = user?.id ?? null

	useEffect(() => {
		if (isAuthLoading) return

		if (!userId) {
			checkedUserIdRef.current = null
			setIsAdmin(false)
			setIsLoading(false)
			return
		}

		if (checkedUserIdRef.current === userId) {
			setIsLoading(false)
			return
		}

		let isCancelled = false
		setIsLoading(true)

		void (async () => {
			try {
				const { data, error } = await supabase
					.from("users")
					.select("is_admin")
					.eq("id", userId)
					.maybeSingle()

				if (isCancelled) return

				if (error) {
					console.error(
						"Something went wrong loading admin status:",
						error,
					)
					checkedUserIdRef.current = null
					setIsAdmin(false)
					return
				}

				checkedUserIdRef.current = userId
				setIsAdmin(data?.is_admin === true)
			} catch (error) {
				if (isCancelled) return
				console.error(
					"Something went wrong loading admin status:",
					error,
				)
				checkedUserIdRef.current = null
				setIsAdmin(false)
			} finally {
				if (!isCancelled) setIsLoading(false)
			}
		})()

		return () => {
			isCancelled = true
		}
	}, [isAuthLoading, userId])

	return {
		isAdmin,
		isLoading: isAuthLoading || isLoading,
	}
}
