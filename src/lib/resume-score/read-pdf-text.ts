import * as pdfjsLib from "pdfjs-dist"
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url"

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc

async function readPageText(page: pdfjsLib.PDFPageProxy): Promise<string> {
	const { items } = await page.getTextContent()
	return items
		.map((item) =>
			"str" in item ? `${item.str}${item.hasEOL ? "\n" : ""}` : "",
		)
		.join("")
}

export async function readPdfText(file: File): Promise<string> {
	const loadingTask = pdfjsLib.getDocument({ data: await file.arrayBuffer() })
	try {
		const pdf = await loadingTask.promise
		const pageNumbers = Array.from(
			{ length: pdf.numPages },
			(_, index) => index + 1,
		)
		const pages = await Promise.all(
			pageNumbers.map(async (pageNumber) =>
				readPageText(await pdf.getPage(pageNumber)),
			),
		)
		return pages.join("\n")
	} finally {
		await loadingTask.destroy()
	}
}
