import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { useIsAdmin } from "@/hooks/use-is-admin"
import { ROUTES } from "@/lib/constants"

export function AdminRoute({ children }: { children: ReactNode }) {
	const { user, isLoading: isAuthLoading, isConfigured } = useAuth()
	const { isAdmin, isLoading: isAdminLoading } = useIsAdmin()

	if (!isConfigured) {
		return <Navigate to={ROUTES.home} replace />
	}

	if (isAuthLoading || isAdminLoading) {
		return (
			<div
				className="flex min-h-[60vh] flex-col items-center justify-center gap-3"
				aria-busy="true"
				aria-live="polite"
			>
				<Loader2 className="size-8 animate-spin text-primary" aria-hidden />
				<span className="text-sm text-muted-foreground">Checking access…</span>
			</div>
		)
	}

	if (!user || !isAdmin) {
		return <Navigate to={ROUTES.home} replace />
	}

	return <>{children}</>
}
