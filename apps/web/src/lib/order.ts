// The part of a display name that decides where a row sits in a list.

/**
 * sortKey folds a display name to the letters that decide its alphabetical
 * position: case is folded and every non-letter — punctuation, spacing, digits
 * — is dropped, so ".ai" sorts as "ai", "9GAG" as "gag" and "About.me" as
 * "aboutme". The row still renders the original name; only the ordering uses
 * the key.
 */
export function sortKey(name: string): string {
	return name.toLowerCase().replace(/[^\p{L}]/gu, '');
}
