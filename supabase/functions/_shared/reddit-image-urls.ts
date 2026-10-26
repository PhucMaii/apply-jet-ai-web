/**
 * Collect allowlisted Reddit/Imgur image URLs from post text and fields.
 * Soft-fail friendly: returns [] when nothing usable is found.
 */

export const MAX_REDDIT_IMAGE_URLS = 4;

const IMAGE_HOST_SUFFIXES = [
  "preview.redd.it",
  "i.redd.it",
  "i.imgur.com",
  "imgur.com",
] as const;

const URL_IN_TEXT_PATTERN = /https?:\/\/[^\s)\]>"']+/gi;

const TRAILING_PUNCTUATION_PATTERN = /[.,;:!?]+$/;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'");
}

function stripTrailingPunctuation(value: string): string {
  return value.replace(TRAILING_PUNCTUATION_PATTERN, "");
}

function hostnameOf(rawUrl: string): string | null {
  try {
    return new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isAllowedRedditImageHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return IMAGE_HOST_SUFFIXES.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`),
  );
}

export function normalizeRedditImageUrl(raw: string): string | null {
  const trimmed = stripTrailingPunctuation(decodeHtmlEntities(raw.trim()));
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  if (!isAllowedRedditImageHost(parsed.hostname)) {
    return null;
  }

  // Gallery / album HTML pages on imgur.com are not direct images.
  if (
    parsed.hostname.toLowerCase() === "imgur.com" ||
    parsed.hostname.toLowerCase().endsWith(".imgur.com")
  ) {
    const path = parsed.pathname.toLowerCase();
    const looksLikeFile = /\.(png|jpe?g|gif|webp)(?:$|\?)/i.test(path);
    const isDirectIHost = parsed.hostname.toLowerCase().startsWith("i.");
    if (!looksLikeFile && !isDirectIHost) {
      return null;
    }
  }

  return parsed.toString();
}

function pushUnique(target: string[], candidate: string | null): void {
  if (!candidate) return;
  if (target.includes(candidate)) return;
  if (target.length >= MAX_REDDIT_IMAGE_URLS) return;
  target.push(candidate);
}

function collectFromText(text: string, target: string[]): void {
  if (!text) return;
  const matches = text.match(URL_IN_TEXT_PATTERN) ?? [];
  for (const match of matches) {
    pushUnique(target, normalizeRedditImageUrl(match));
    if (target.length >= MAX_REDDIT_IMAGE_URLS) return;
  }
}

export interface CollectRedditImageUrlsInput {
  body?: string | null;
  imageUrls?: string[] | null;
  url?: string | null;
}

/** Deduped, allowlisted image URLs capped at MAX_REDDIT_IMAGE_URLS. */
export function collectRedditImageUrls(
  input: CollectRedditImageUrlsInput,
): string[] {
  const collected: string[] = [];

  collectFromText(input.body ?? "", collected);

  for (const candidate of input.imageUrls ?? []) {
    pushUnique(collected, normalizeRedditImageUrl(candidate));
    if (collected.length >= MAX_REDDIT_IMAGE_URLS) break;
  }

  if (collected.length < MAX_REDDIT_IMAGE_URLS) {
    pushUnique(collected, normalizeRedditImageUrl(input.url ?? ""));
  }

  return collected;
}
