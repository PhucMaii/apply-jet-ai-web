import { useEffect, useState } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "react-hot-toast"
import { EmptyDocumentHint } from "@/components/applications/empty-document"
import { GeneratedDocumentPreview } from "@/components/applications/document-preview"
import { isAllowToGenerateResume } from "@/components/applications/helpers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/context/auth-context"
import { useProfilePage } from "@/hooks/use-profile-page"
import { invokeGenerateCoverLetter } from "@/lib/application-generation"
import { COVER_LETTER_TAB_COPY } from "@/lib/application-qa-copy"
import {
	COVER_LETTER_TONE_META,
	COVER_LETTER_TONES,
	type CoverLetterTone,
} from "@/lib/cover-letter-tone"
import { PROFILE_SURFACE } from "@/lib/profile-surface"
import { cn } from "@/lib/utils"
import type {
	ApplicationDetailForm,
	GeneratedDocumentRow,
} from "@/types/application-detail"
import { useGeneratedCoverLetter } from "../../../hooks/useGeneratedCoverLetter"
import {
	downloadFromUrl,
	downloadTextContent,
} from "@/lib/application-generation"

interface GeneratedCoverLetterTabProps {
	form: ApplicationDetailForm
	generatedCoverLetter: GeneratedDocumentRow | null
	refetchApplication: () => void
	resumeText: string
}

function GeneratedCoverLetterTab({
	form,
	generatedCoverLetter,
	refetchApplication,
	resumeText,
}: GeneratedCoverLetterTabProps) {
	const { user } = useAuth()
	const { getCoverLetterDownloadUrl } = useGeneratedCoverLetter()
	const { userProfile } = useProfilePage()

	const [tone, setTone] = useState<CoverLetterTone>("Professional")
	const [coverCompany, setCoverCompany] = useState(form.companyName)
	const [coverJobTitle, setCoverJobTitle] = useState(form.jobTitle)
	const [hiringManager, setHiringManager] = useState("")
	const [generatingCover, setGeneratingCover] = useState(false)
	const [downloadingCover, setDownloadingCover] = useState(false)
	const hasCoverLetter = Boolean(generatedCoverLetter)

	useEffect(() => {
		setCoverCompany(form.companyName)
		setCoverJobTitle(form.jobTitle)
	}, [form.companyName, form.jobTitle, form.id])

	async function handleGenerateCoverLetter() {
		if (!user) return
		if (!form.jobDescription.trim()) {
			toast.error(COVER_LETTER_TAB_COPY.needJobDescription)
			return
		}
		if (!isAllowToGenerateResume(userProfile)) {
			toast.error(COVER_LETTER_TAB_COPY.needProfile)
			return
		}

		setGeneratingCover(true)
		try {
			await invokeGenerateCoverLetter({
				resumeText: resumeText ?? "",
				jdText: form.jobDescription.trim(),
				userId: user.id,
				jobUrl: form.jobUrl,
				companyName: coverCompany.trim(),
				roleTitle: coverJobTitle.trim(),
				hiringManager: hiringManager.trim() || undefined,
				tone,
				applicationId: form.id,
			})
			toast.success(
				hasCoverLetter
					? COVER_LETTER_TAB_COPY.regenerated
					: COVER_LETTER_TAB_COPY.generated,
			)
			await refetchApplication()
		} catch (err) {
			console.error("Something went wrong generating cover letter:", err)
			toast.error(
				err instanceof Error
					? err.message
					: COVER_LETTER_TAB_COPY.generateFailed,
			)
		} finally {
			setGeneratingCover(false)
		}
	}

	async function handleDownloadCover() {
		if (!generatedCoverLetter) return
		setDownloadingCover(true)
		try {
			if (generatedCoverLetter.file_url) {
				const filename = `${form.companyName}-cover-letter.pdf`
				const url = await getCoverLetterDownloadUrl(
					generatedCoverLetter.id,
					filename,
				)
				await downloadFromUrl(url, filename)
				return
			}
			downloadTextContent(
				generatedCoverLetter.content,
				`${form.companyName}-cover-letter.txt`,
			)
		} catch (err) {
			console.error("Something went wrong downloading cover letter:", err)
			if (generatedCoverLetter.content) {
				downloadTextContent(
					generatedCoverLetter.content,
					`${form.companyName}-cover-letter.txt`,
				)
			} else {
				toast.error(
					err instanceof Error ? err.message : "Download failed.",
				)
			}
		} finally {
			setDownloadingCover(false)
		}
	}

	return (
		<div className="space-y-6">
			{hasCoverLetter ? (
				<p className="text-sm text-neutral-600">
					{COVER_LETTER_TAB_COPY.regenerateHint}
				</p>
			) : null}

			<fieldset className="space-y-3">
				<legend className="text-sm font-semibold text-neutral-900">
					{COVER_LETTER_TAB_COPY.toneLegend}
				</legend>
				<div className="grid gap-3 sm:grid-cols-3">
					{COVER_LETTER_TONES.map((option: CoverLetterTone) => {
						const selected = tone === option
						return (
							<label
								key={option}
								className={cn(
									"cursor-pointer rounded-xl border p-4 transition-colors",
									selected
										? "border-primary bg-primary/5 ring-1 ring-primary/25"
										: "border-neutral-200 bg-white hover:border-primary/30",
								)}
							>
								<input
									type="radio"
									name="cover-tone"
									value={option}
									checked={selected}
									className="sr-only"
									onChange={() => setTone(option)}
								/>
								<span className="block text-sm font-semibold text-neutral-900">
									{option}
								</span>
								<span className="mt-1 block text-xs leading-relaxed text-neutral-500">
									{COVER_LETTER_TONE_META[option].description}
								</span>
							</label>
						)
					})}
				</div>
			</fieldset>

			<div className="grid gap-4 sm:grid-cols-2">
				<div className="space-y-2">
					<Label
						htmlFor="cover-company"
						className={PROFILE_SURFACE.fieldLabel}
					>
						{COVER_LETTER_TAB_COPY.companyLabel}
					</Label>
					<Input
						id="cover-company"
						value={coverCompany}
						onChange={(event) => setCoverCompany(event.target.value)}
						className={PROFILE_SURFACE.fieldInput}
					/>
				</div>
				<div className="space-y-2">
					<Label
						htmlFor="cover-job-title"
						className={PROFILE_SURFACE.fieldLabel}
					>
						{COVER_LETTER_TAB_COPY.jobTitleLabel}
					</Label>
					<Input
						id="cover-job-title"
						value={coverJobTitle}
						onChange={(event) => setCoverJobTitle(event.target.value)}
						className={PROFILE_SURFACE.fieldInput}
					/>
				</div>
				<div className="space-y-2 sm:col-span-2">
					<Label
						htmlFor="cover-hiring-manager"
						className={PROFILE_SURFACE.fieldLabel}
					>
						{COVER_LETTER_TAB_COPY.hiringManagerLabel}{" "}
						<span className="font-normal text-neutral-500">
							{COVER_LETTER_TAB_COPY.hiringManagerOptional}
						</span>
					</Label>
					<Input
						id="cover-hiring-manager"
						placeholder={COVER_LETTER_TAB_COPY.hiringManagerPlaceholder}
						value={hiringManager}
						onChange={(event) => setHiringManager(event.target.value)}
						className={PROFILE_SURFACE.fieldInput}
					/>
				</div>
			</div>

			<Button
				type="button"
				size="lg"
				className="w-full gap-2 sm:w-auto"
				disabled={generatingCover}
				onClick={() => void handleGenerateCoverLetter()}
			>
				{generatingCover ? (
					<Loader2 className="size-4 animate-spin" aria-hidden />
				) : (
					<Sparkles className="size-4" aria-hidden />
				)}
				{generatingCover
					? COVER_LETTER_TAB_COPY.generating
					: hasCoverLetter
						? COVER_LETTER_TAB_COPY.regenerate
						: COVER_LETTER_TAB_COPY.generate}
			</Button>

			{generatedCoverLetter ? (
				<GeneratedDocumentPreview
					title={COVER_LETTER_TAB_COPY.previewTitle}
					content={generatedCoverLetter.content}
					createdAt={generatedCoverLetter.created_at}
					downloading={downloadingCover}
					onDownload={() => void handleDownloadCover()}
				/>
			) : (
				<EmptyDocumentHint label={COVER_LETTER_TAB_COPY.empty} />
			)}
		</div>
	)
}

export default GeneratedCoverLetterTab
