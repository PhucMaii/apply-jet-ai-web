import { Link } from "react-router-dom"
import { Kanban, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { APPLICATIONS_COPY } from "@/lib/applications-copy"
import { ROUTES } from "@/lib/constants"

interface ApplicationsEmptyStateProps {
	onQuickAdd: () => void
}

export function ApplicationsEmptyState({ onQuickAdd }: ApplicationsEmptyStateProps) {
	return (
		<EmptyState
			title={APPLICATIONS_COPY.emptyTitle}
			description={APPLICATIONS_COPY.emptyBody}
			icon={Kanban}
			actions={
				<>
					<Button onClick={onQuickAdd}>
						<Plus aria-hidden />
						{APPLICATIONS_COPY.addApplication}
					</Button>
					<Button variant="ghost" asChild>
						<Link to={ROUTES.jobs}>{APPLICATIONS_COPY.emptyBrowseJobs}</Link>
					</Button>
				</>
			}
		/>
	)
}
