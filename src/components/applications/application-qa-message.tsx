import { Check, Copy } from "lucide-react"
import { toast } from "react-hot-toast"
import { ApplicationQaFeedback } from "@/components/applications/application-qa-feedback"
import { Button } from "@/components/ui/button"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import { APPLICATION_QA_STATUS } from "@/types/application-qa"
import type { ApplicationQaThread } from "@/types/application-qa"
import { cn } from "@/lib/utils"

interface ApplicationQaMessageProps {
	thread: ApplicationQaThread
	isAnswering: boolean
	onKeep: (threadId: string) => void
	onRegenerate: (thread: ApplicationQaThread, feedback: string) => void
}

export function ApplicationQaMessage({
	thread,
	isAnswering,
	onKeep,
	onRegenerate,
}: ApplicationQaMessageProps) {
	const isPending = thread.status === APPLICATION_QA_STATUS.pending

	async function handleCopy() {
		try {
			await navigator.clipboard.writeText(thread.answer)
			toast.success(APPLICATION_QA_COPY.copied)
		} catch (copyError) {
			console.error("Something went wrong copying Q&A answer:", copyError)
			toast.error(APPLICATION_QA_COPY.copyFailed)
		}
	}

	function handleKeep() {
		onKeep(thread.id)
	}

	function handleRegenerate(feedback: string) {
		onRegenerate(thread, feedback)
	}

	return (
		<article className="space-y-3">
			<div className="flex justify-end">
				<div className="max-w-[90%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground sm:max-w-[75%]">
					<p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground/80">
						{APPLICATION_QA_COPY.userLabel}
					</p>
					<p className="whitespace-pre-wrap">{thread.question}</p>
				</div>
			</div>

			<div className="flex justify-start">
				<div
					className={cn(
						"max-w-[95%] rounded-2xl rounded-bl-md border border-neutral-200",
						"bg-white px-4 py-3 text-sm leading-relaxed text-neutral-800",
						"sm:max-w-[80%]",
					)}
				>
					<div className="mb-2 flex items-center justify-between gap-3">
						<p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
							{APPLICATION_QA_COPY.assistantLabel}
						</p>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="h-8 px-2"
							onClick={() => void handleCopy()}
						>
							<Copy className="size-3.5" aria-hidden />
							{APPLICATION_QA_COPY.copy}
						</Button>
					</div>
					<p className="whitespace-pre-wrap">{thread.answer}</p>
					{thread.missingFacts.length > 0 || thread.askUser ? (
						<div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
							<p className="text-xs font-semibold text-neutral-800">
								{APPLICATION_QA_COPY.missingTitle}
							</p>
							{thread.askUser ? (
								<p className="mt-1 text-xs text-neutral-600">
									{thread.askUser}
								</p>
							) : null}
							{thread.missingFacts.length > 0 ? (
								<ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-neutral-600">
									{thread.missingFacts.map((fact) => (
										<li key={fact}>{fact}</li>
									))}
								</ul>
							) : null}
						</div>
					) : null}
					{isPending ? (
						<ApplicationQaFeedback
							key={thread.answer}
							isAnswering={isAnswering}
							onKeep={handleKeep}
							onRegenerate={handleRegenerate}
						/>
					) : (
						<p className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-700">
							<Check className="size-3.5" aria-hidden />
							{APPLICATION_QA_COPY.kept}
						</p>
					)}
				</div>
			</div>
		</article>
	)
}
