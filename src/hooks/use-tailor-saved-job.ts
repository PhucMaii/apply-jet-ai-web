import { useMutation } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/auth-context"
import { applicationDetailPath } from "@/lib/constants"
import { invokeCreateTailoredApplication } from "@/lib/create-tailored-application"
import { prefillResume } from "@/lib/resume"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"
import { supabase } from "@/lib/supabase"

const PROFILE_TABLES = [
	"user_work_experiences",
	"user_educations",
	"user_projects",
	"user_skills",
] as const

async function hasRows(
	table: (typeof PROFILE_TABLES)[number],
	userId: string,
): Promise<boolean> {
	const { count, error } = await supabase
		.from(table)
		.select("id", { count: "exact", head: true })
		.eq("user_id", userId)
	if (error) throw error
	return (count ?? 0) > 0
}

async function isProfileEmpty(userId: string): Promise<boolean> {
	const sections = await Promise.all(
		PROFILE_TABLES.map((table) => hasRows(table, userId)),
	)
	return !sections.includes(true)
}

/**
 * Tailoring reads the profile, so a new account is filled from its resume.
 * Filling replaces every section, so it never runs on a profile with entries.
 */
export function useTailorSavedJob(applicationId: string) {
	const { user } = useAuth()
	const navigate = useNavigate()

	return useMutation({
		mutationFn: async () => {
			if (!user) throw new Error("Expected a signed-in user to tailor a job")
			if (await isProfileEmpty(user.id)) await prefillResume(user.id)
			return invokeCreateTailoredApplication({ userId: user.id, applicationId })
		},
		onSuccess: () => navigate(applicationDetailPath(applicationId)),
		onError: (error) => {
			console.error("Something went wrong tailoring the saved job:", error)
			toast.error(RESUME_SCORE_COPY.member.tailorFailed)
		},
	})
}
