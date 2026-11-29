import { useEffect } from "react"

const JSON_LD_TYPE = "application/ld+json"

/** Injects one JSON-LD `<script>` into `<head>` while mounted. `null` renders nothing. */
export function useJsonLd(data: Record<string, unknown> | null) {
	const serialized = data ? JSON.stringify(data) : null

	useEffect(() => {
		if (!serialized) return
		const script = document.createElement("script")
		script.type = JSON_LD_TYPE
		script.text = serialized
		document.head.appendChild(script)
		return () => script.remove()
	}, [serialized])
}
