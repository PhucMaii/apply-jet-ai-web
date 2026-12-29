import { useEffect, useState } from "react"
import { animate, useReducedMotion } from "framer-motion"
import { LANDING_EASE_OUT } from "@/lib/landing-motion"

const COUNT_UP_SECONDS = 0.9

export function useCountUp(target: number): number {
	const reduceMotion = useReducedMotion()
	const [value, setValue] = useState(0)

	useEffect(() => {
		if (reduceMotion) return
		const controls = animate(0, target, {
			duration: COUNT_UP_SECONDS,
			ease: LANDING_EASE_OUT,
			onUpdate: setValue,
		})
		return () => controls.stop()
	}, [target, reduceMotion])

	return reduceMotion ? target : Math.round(value)
}
