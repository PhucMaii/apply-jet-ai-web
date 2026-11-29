import { OAuthReturnHandler } from "@/components/auth/oauth-return-handler"
import { useRobotsMeta } from "@/lib/use-robots-meta"
import { AppRoutes } from "@/routes"

export function AppShell() {
	useRobotsMeta()

	return (
		<>
			<OAuthReturnHandler />
			{/* Landing uses a light editorial layout — no cursor spotlight */}
			<AppRoutes />
		</>
	)
}
