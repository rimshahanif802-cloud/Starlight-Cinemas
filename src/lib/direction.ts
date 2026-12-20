/**
 * Detects whether a text string contains predominantly Arabic/Urdu script characters
 * so that Urdu messages render automatically right-to-left with appropriate typography.
 */
const URDU_SCRIPT_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const LATIN_SCRIPT_REGEX = /[A-Za-z]/g;

export function detectTextDirection(text: string): 'rtl' | 'ltr' {
  if (!text) return 'ltr';
  const urduMatches = text.match(URDU_SCRIPT_REGEX)?.length ?? 0;
  if (urduMatches === 0) return 'ltr';
  const latinMatches = text.match(LATIN_SCRIPT_REGEX)?.length ?? 0;
  return urduMatches >= Math.max(2, latinMatches * 0.35) ? 'rtl' : 'ltr';
}
