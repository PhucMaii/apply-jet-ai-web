import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
	APPLICATION_QA_COPY,
	APPLICATION_QA_EXAMPLES,
} from "@/lib/application-qa-copy"

interface ApplicationQaEmptyProps {
	onPickExample: (question: string) => void
}

export function ApplicationQaEmpty({
	onPickExample,
}: ApplicationQaEmptyProps) {
	return (
		<div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
			<span className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
				<MessageCircle className="size-6" aria-hidden />
			</span>
			<h2 className="text-base font-semibold text-neutral-900">
				{APPLICATION_QA_COPY.emptyTitle}
			</h2>
			<p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
				{APPLICATION_QA_COPY.emptyBody}
			</p>
			<div className="mt-5 flex max-w-lg flex-wrap justify-center gap-2">
				{APPLICATION_QA_EXAMPLES.map((example) => (
					<Button
						key={example}
						type="button"
						variant="outline"
						size="sm"
						className="h-auto whitespace-normal px-3 py-2 text-left"
						onClick={() => onPickExample(example)}
					>
						{example}
					</Button>
				))}
			</div>
		</div>
	)
}
