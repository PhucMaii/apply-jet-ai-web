import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from "react"

interface OutreachWorkspaceValue {
	openDraftPostId: number | null
	setOpenDraftPostId: (id: number | null) => void
	toggleDraftPostId: (id: number) => void
}

const OutreachWorkspaceContext =
	createContext<OutreachWorkspaceValue | null>(null)

export function OutreachWorkspaceProvider({
	children,
}: {
	children: ReactNode
}) {
	const [openDraftPostId, setOpenDraftPostId] = useState<number | null>(null)

	const toggleDraftPostId = useCallback((id: number) => {
		setOpenDraftPostId((current) => (current === id ? null : id))
	}, [])

	const value = useMemo(
		() => ({
			openDraftPostId,
			setOpenDraftPostId,
			toggleDraftPostId,
		}),
		[openDraftPostId, toggleDraftPostId],
	)

	return (
		<OutreachWorkspaceContext.Provider value={value}>
			{children}
		</OutreachWorkspaceContext.Provider>
	)
}

export function useOutreachWorkspace() {
	const context = useContext(OutreachWorkspaceContext)
	if (!context) {
		throw new Error(
			"useOutreachWorkspace must be used within OutreachWorkspaceProvider",
		)
	}
	return context
}
