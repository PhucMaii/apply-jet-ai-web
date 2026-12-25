import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { ApplicationQaComposer } from "@/components/applications/application-qa-composer"
import { ApplicationQaEmpty } from "@/components/applications/application-qa-empty"
import { ApplicationQaMessage } from "@/components/applications/application-qa-message"
import { useApplicationQa } from "@/hooks/use-application-qa"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import type { ApplicationDetailForm } from "@/types/application-detail"
import type { ApplicationQaThread } from "@/types/application-qa"

interface ApplicationQaChatTabProps {
	form: ApplicationDetailForm
	hasResume: boolean
	isResumeLoading?: boolean
}

export function ApplicationQaChatTab({
	form,
	hasResume,
	isResumeLoading = false,
}: ApplicationQaChatTabProps) {
	const {
		threads,
		isLoadingHistory,
		isAnswering,
		error,
		askQuestion,
		acceptAnswer,
	} = useApplicationQa(form.id)
	const [draft, setDraft] = useState("")
	const listRef = useRef<HTMLDivElement>(null)
	const hasJobDescription = Boolean(form.jobDescription.trim())
	const canAsk =
		hasJobDescription && hasResume && !isAnswering && !isResumeLoading

	useEffect(() => {
		listRef.current?.scrollTo({
			top: listRef.current.scrollHeight,
			behavior: "smooth",
		})
	}, [threads, isAnswering])

	async function handleSubmit() {
		if (!canAsk) return
		const question = draft.trim()
		if (!question) return
		const didAnswer = await askQuestion({ question })
		if (didAnswer) setDraft("")
	}

	function handlePickExample(question: string) {
		setDraft(question)
	}

	function handleKeep(threadId: string) {
		acceptAnswer(threadId)
	}

	function handleRegenerate(thread: ApplicationQaThread, feedback: string) {
		void askQuestion({
			question: thread.question,
			feedback,
			thread,
		})
	}

	const blocker = !hasJobDescription
		? APPLICATION_QA_COPY.needJobDescription
		: !isResumeLoading && !hasResume
			? APPLICATION_QA_COPY.needResume
			: null

	return (
		<div className="flex h-full min-h-[28rem] flex-1 flex-col bg-neutral-50">
			<header className="border-b border-neutral-200 bg-white px-4 py-4 sm:px-6">
				<h2 className="text-base font-semibold text-neutral-900">
					{APPLICATION_QA_COPY.title}
				</h2>
				<p className="mt-1 text-sm text-neutral-600">
					{APPLICATION_QA_COPY.subtitle}
				</p>
				<p className="mt-1 text-xs text-neutral-500">
					{APPLICATION_QA_COPY.groundedHint}
				</p>
			</header>

			<div
				ref={listRef}
				className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4 sm:px-6"
			>
				{isLoadingHistory ? (
					<div
						className="flex flex-1 items-center justify-center text-sm text-neutral-500"
						role="status"
					>
						<Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
						Loading answers…
					</div>
				) : threads.length === 0 ? (
					<ApplicationQaEmpty onPickExample={handlePickExample} />
				) : (
					<div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
						<p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
							{APPLICATION_QA_COPY.historyLabel}
						</p>
						{threads.map((thread) => (
							<ApplicationQaMessage
								key={thread.id}
								thread={thread}
								isAnswering={isAnswering}
								onKeep={handleKeep}
								onRegenerate={handleRegenerate}
							/>
						))}
					</div>
				)}
			</div>

			{error || blocker ? (
				<p
					className="border-t border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700"
					role="alert"
				>
					{error ?? blocker}
				</p>
			) : null}

			<ApplicationQaComposer
				value={draft}
				disabled={!canAsk}
				onChange={setDraft}
				onSubmit={() => void handleSubmit()}
			/>
		</div>
	)
}
