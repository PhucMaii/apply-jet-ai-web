import type {
	SubscriptionRow,
	UserEducationRow,
	UserLinkRow,
	UserProfileRow,
	UserProjectRow,
	UserSkillCategoryRow,
	UserSkillRow,
	UserWorkExperienceRow,
} from "@/types/database"

/** Languages and certifications are edited as comma-separated strings. */
export interface AdditionalInfoFormValues {
	id?: string
	user_id?: string | null
	created_at?: string | null
	languages: string
	certifications: string
}

/** Shape returned by `useProfilePage().userProfile`. */
export interface ProfilePageData {
	profile: UserProfileRow
	subscription: SubscriptionRow | null
	workExperiences: UserWorkExperienceRow[]
	educations: UserEducationRow[]
	projects: UserProjectRow[]
	links: UserLinkRow[]
	additionalInfo: AdditionalInfoFormValues | null
	skills: UserSkillRow[]
	skillCategories: UserSkillCategoryRow[]
	resumeText: string | null
}
