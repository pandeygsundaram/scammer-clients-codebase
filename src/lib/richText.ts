/**
 * Helpers for the rich-text note fields (scene notes, breakdown notes, element
 * notes). Those fields store HTML, but older rows hold plain text, so values
 * are normalised on the way in and flattened on the way out for plain-text
 * consumers such as CSV / print export.
 *
 * Deliberately regex-based rather than DOM-based so it works on the server too.
 */

const HTML_TAG_RE = /<\/?[a-z][\s\S]*?>/i;

/** True when the value already contains markup. */
export function looksLikeHtml(value: string): boolean {
  return HTML_TAG_RE.test(value);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Normalise a stored note to HTML. Plain-text values (the legacy format) get
 * one paragraph per line so existing notes keep their line breaks.
 */
export function textToHtml(value: string | null | undefined): string {
  const str = value ?? '';
  if (!str.trim()) return '';
  if (looksLikeHtml(str)) return str;
  return str
    .split('\n')
    .map(line => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

const BLOCK_END_RE = /<\/(p|div|h[1-6]|li|blockquote|pre|tr)\s*>/gi;

/** Flatten a note to plain text for exports and other non-HTML surfaces. */
export function htmlToText(value: string | null | undefined): string {
  const str = value ?? '';
  if (!str) return '';
  if (!looksLikeHtml(str)) return str;
  return str
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(BLOCK_END_RE, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    // &amp; last, so "&amp;lt;" doesn't decode twice.
    .replace(/&amp;/gi, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
