/**
 * Best-effort Gemini OCR for Reddit screenshot URLs.
 * Never throws to the caller: failed images return empty text.
 */

const GEMINI_PRIMARY_MODEL = "gemini-3.8-flash";
const GEMINI_FAILOVER_MODEL = "gemini-3.1-flash-lite";
const GEMINI_MODELS = [GEMINI_PRIMARY_MODEL, GEMINI_FAILOVER_MODEL] as const;

const FETCH_TIMEOUT_MS = 12_000;
const OCR_TIMEOUT_MS = 20_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_OCR_CHARS_PER_IMAGE = 4_000;

const OCR_INSTRUCTION =
  "Extract all readable text from this image. Preserve reading order, " +
  "line breaks, bullet points, and section headings when possible. " +
  "Return plain text only. If there is no readable text, return an empty string.";

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; ApplyJetDraftBot/1.0; +https://applyjetai.com)",
  Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
};

function geminiGenerateUrl(model: string, apiKey: string): string {
  return (
    `https://generativelanguage.googleapis.com/v1beta/models/${model}` +
    `:generateContent?key=${encodeURIComponent(apiKey)}`
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function normalizeMimeType(contentType: string | null): string | null {
  if (!contentType) return null;
  const mime = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!mime.startsWith("image/")) return null;
  if (mime === "image/jpg") return "image/jpeg";
  return mime;
}

async function fetchImageBytes(
  imageUrl: string,
): Promise<{ mimeType: string; base64: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(imageUrl, {
      method: "GET",
      headers: FETCH_HEADERS,
      redirect: "follow",
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error("Something went wrong fetching image for OCR:", {
        imageUrl,
        status: response.status,
      });
      return null;
    }

    const mimeType = normalizeMimeType(response.headers.get("content-type"));
    if (!mimeType) {
      console.error("Something went wrong: OCR fetch was not an image", {
        imageUrl,
        contentType: response.headers.get("content-type"),
      });
      return null;
    }

    const buffer = new Uint8Array(await response.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_BYTES) {
      console.error("Something went wrong: OCR image size out of bounds", {
        imageUrl,
        byteLength: buffer.byteLength,
      });
      return null;
    }

    return { mimeType, base64: bytesToBase64(buffer) };
  } catch (error) {
    console.error("Something went wrong fetching image for OCR:", {
      imageUrl,
      error,
    });
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractGeminiText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const candidates = (payload as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  }).candidates;
  const parts = candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("\n")
    .trim();
  return text.slice(0, MAX_OCR_CHARS_PER_IMAGE);
}

async function callGeminiOcr(
  apiKey: string,
  mimeType: string,
  base64: string,
): Promise<string> {
  const requestBody = JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64 } },
          { text: OCR_INSTRUCTION },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 4096,
    },
  });

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OCR_TIMEOUT_MS);

    try {
      const response = await fetch(geminiGenerateUrl(model, apiKey), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody,
        signal: controller.signal,
      });

      if (!response.ok) {
        const details = await response.text();
        console.error("Something went wrong calling Gemini OCR:", {
          model,
          status: response.status,
          details,
        });
        continue;
      }

      const payload = await response.json();
      const text = extractGeminiText(payload);
      if (text) return text;
    } catch (error) {
      console.error("Something went wrong during Gemini OCR request:", {
        model,
        error,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  return "";
}

/** OCR one image URL. Returns "" on any failure. */
export async function ocrImageUrl(
  imageUrl: string,
  apiKey: string | undefined,
): Promise<string> {
  if (!apiKey) return "";

  const fetched = await fetchImageBytes(imageUrl);
  if (!fetched) return "";

  return callGeminiOcr(apiKey, fetched.mimeType, fetched.base64);
}

export interface OcrImageBatchResult {
  texts: string[];
  succeeded: number;
  attempted: number;
}

/** OCR many URLs in parallel. Soft-fails per image. */
export async function ocrImageUrls(
  imageUrls: string[],
  apiKey: string | undefined,
): Promise<OcrImageBatchResult> {
  if (!apiKey || imageUrls.length === 0) {
    return { texts: [], succeeded: 0, attempted: imageUrls.length };
  }

  const settled = await Promise.all(
    imageUrls.map(async (imageUrl) => {
      const text = await ocrImageUrl(imageUrl, apiKey);
      return text.trim();
    }),
  );

  const texts = settled.filter(Boolean);
  return {
    texts,
    succeeded: texts.length,
    attempted: imageUrls.length,
  };
}
