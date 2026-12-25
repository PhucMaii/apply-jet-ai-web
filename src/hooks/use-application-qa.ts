import { useEffect, useState } from "react"
import { useAuth } from "@/context/auth-context"
import {
	fetchApplicationQa,
	invokeAnswerApplicationQuestion,
} from "@/lib/application-qa"
import { APPLICATION_QA_COPY } from "@/lib/application-qa-copy"
import {
	APPLICATION_QA_STATUS,
	type ApplicationQaThread,
} from "@/types/application-qa"

interface AskApplicationQuestionInput {
	question: string
	feedback?: string
	thread?: ApplicationQaThread
}

export function useApplicationQa(applicationId: string) {
	const { user } = useAuth()
	const [threads, setThreads] = useState<ApplicationQaThread[]>([])
	const [isLoadingHistory, setIsLoadingHistory] = useState(true)
	const [isAnswering, setIsAnswering] = useState(false)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		let isCancelled = false

		async function loadHistory() {
			if (!user?.id || !applicationId) {
				setThreads([])
				setIsLoadingHistory(false)
				return
			}

			setIsLoadingHistory(true)
			try {
				const rows = await fetchApplicationQa(applicationId, user.id)
				if (!isCancelled) {
					setThreads(rows)
					setError(null)
				}
			} catch (loadError) {
				console.error(
					"Something went wrong loading application Q&A:",
					loadError,
				)
				if (!isCancelled) {
					setError(APPLICATION_QA_COPY.loadFailed)
				}
			} finally {
				if (!isCancelled) setIsLoadingHistory(false)
			}
		}

		void loadHistory()
		return () => {
			isCancelled = true
		}
	}, [applicationId, user?.id])

	async function askQuestion({
		question,
		feedback,
		thread,
	}: AskApplicationQuestionInput): Promise<boolean> {
		const trimmed = question.trim()
		if (!trimmed) {
			setError(APPLICATION_QA_COPY.needQuestion)
			return false
		}

		setIsAnswering(true)
		setError(null)
		try {
			const history = threads.flatMap((item) => [
				{ role: "user" as const, content: item.question },
				{ role: "assistant" as const, content: item.answer },
			])
			const result = await invokeAnswerApplicationQuestion({
				applicationId,
				question: trimmed,
				previousAnswer: thread?.answer,
				feedback,
				qaId: thread?.id,
				history,
			})

			const nextThread: ApplicationQaThread = {
				id: result.id,
				question: result.question,
				answer: result.answer,
				missingFacts: result.missingFacts,
				askUser: result.askUser,
				status: APPLICATION_QA_STATUS.pending,
				createdAt: thread?.createdAt ?? new Date().toISOString(),
			}

			setThreads((current) => {
				const exists = current.some((item) => item.id === nextThread.id)
				if (!exists) return [...current, nextThread]
				return current.map((item) =>
					item.id === nextThread.id ? nextThread : item,
				)
			})
			return true
		} catch (askError) {
			console.error(
				"Something went wrong answering application question:",
				askError,
			)
			setError(
				askError instanceof Error
					? askError.message
					: APPLICATION_QA_COPY.answerFailed,
			)
			return false
		} finally {
			setIsAnswering(false)
		}
	}

	function acceptAnswer(threadId: string) {
		setThreads((current) =>
			current.map((item) =>
				item.id === threadId
					? { ...item, status: APPLICATION_QA_STATUS.accepted }
					: item,
			),
		)
	}

	return {
		threads,
		isLoadingHistory,
		isAnswering,
		error,
		askQuestion,
		acceptAnswer,
	}
}
