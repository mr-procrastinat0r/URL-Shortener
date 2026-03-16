/**
 * NLP-based short URL slug generation.
 * Extracts meaningful words from the URL path and domain to create readable short codes.
 */

// Common stop words and URL noise to filter out
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
  "be", "have", "has", "had", "do", "does", "did", "will", "would",
  "could", "should", "may", "might", "must", "shall", "can", "need",
  "www", "com", "org", "net", "io", "co", "html", "php", "asp",
  "index", "page", "post", "article", "blog", "tag", "category",
  "item", "id", "p", "ref", "utm", "source", "medium", "campaign",
]);

const MAX_SLUG_WORDS = 3;
const MIN_WORD_LENGTH = 2;
const SLUG_MAX_LENGTH = 30;

function slugifyWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 12);
}

function extractPathSegments(url: string): string[] {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/^\/|\/$/g, "");
    const segments = path.split("/").filter(Boolean);
    const host = u.hostname.replace(/^www\./, "").split(".")[0];
    if (host && host.length > 2 && !/^\d+$/.test(host)) {
      segments.unshift(host);
    }
    return segments;
  } catch {
    return [];
  }
}

function tokenize(segment: string): string[] {
  const normalized = segment
    .replace(/[-_]/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "");
  return normalized.split(/\s+/).filter(Boolean);
}

/**
 * Generate a human-readable short code from a URL using simple NLP-style processing:
 * - Parse URL path and domain
 * - Tokenize and filter stop words
 * - Pick meaningful tokens and slugify
 */
export function generateSlugFromUrl(longUrl: string): string {
  const segments = extractPathSegments(longUrl);
  const words: string[] = [];

  for (const segment of segments) {
    if (words.length >= MAX_SLUG_WORDS) break;
    const tokens = tokenize(segment);
    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (
        token.length >= MIN_WORD_LENGTH &&
        !STOP_WORDS.has(lower) &&
        !/^\d+$/.test(token)
      ) {
        const slug = slugifyWord(token);
        if (slug && !words.includes(slug)) {
          words.push(slug);
          if (words.length >= MAX_SLUG_WORDS) break;
        }
      }
    }
  }

  let slug = words.join("-").slice(0, SLUG_MAX_LENGTH);
  if (!slug) {
    slug = randomSlug(6);
  }
  return slug;
}

/** Fallback random slug when NLP yields nothing or for uniqueness suffix */
export function randomSlug(length: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

/**
 * Ensure unique short code: use NLP slug, append random suffix if needed.
 */
export function ensureUniqueSlug(
  baseSlug: string,
  existingCodes: Set<string>
): string {
  let candidate = baseSlug;
  let attempts = 0;
  const maxAttempts = 50;
  while (existingCodes.has(candidate) && attempts < maxAttempts) {
    candidate = `${baseSlug}-${randomSlug(4)}`;
    attempts++;
  }
  if (existingCodes.has(candidate)) {
    return randomSlug(8);
  }
  return candidate;
}
