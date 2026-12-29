import { MAX_RESUME_FILE_BYTES } from "@/lib/resume-score/config"
import { RESUME_SCORE_COPY } from "@/lib/resume-score/copy"

type ReadText = (file: File) => Promise<string>

/** Readers load on demand so the landing page doesn't ship them up front. */
const READER_BY_EXTENSION: Record<string, ReadText> = {
	pdf: async (file) => {
		const { readPdfText } = await import("@/lib/resume-score/read-pdf-text")
		return readPdfText(file)
	},
	docx: async (file) => {
		const { default: mammoth } = await import("mammoth")
		const arrayBuffer = await file.arrayBuffer()
		const { value } = await mammoth.extractRawText({ arrayBuffer })
		return value
	},
}

function getReader(file: File): ReadText | undefined {
	const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
	return READER_BY_EXTENSION[extension]
}

export function validateResumeFile(file: File): string | null {
	if (!getReader(file)) return RESUME_SCORE_COPY.errors.fileType
	if (file.size > MAX_RESUME_FILE_BYTES) {
		return RESUME_SCORE_COPY.errors.fileSize
	}
	return null
}

/** Returns an empty string when the file can't be read, e.g. a locked PDF. */
export async function readResumeFile(file: File): Promise<string> {
	try {
		const text = await getReader(file)?.(file)
		return text?.trim() ?? ""
	} catch (error) {
		console.error("Something went wrong reading the resume file:", error)
		return ""
	}
}
