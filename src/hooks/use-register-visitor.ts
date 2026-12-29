import { useEffect } from "react"
import { useUser } from "../../hooks/useUser"

/** Counts a visit to a public page. The page works the same if this fails. */
export function useRegisterVisitor(): void {
	const { checkAndRegisterVisitor } = useUser()

	useEffect(() => {
		checkAndRegisterVisitor().catch((error) => {
			console.error("Something went wrong registering the visitor:", error)
		})
	}, [checkAndRegisterVisitor])
}
