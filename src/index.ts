import { customAlphabet } from "nanoid";

/**
 * Soft alphabet: lowercase alphanumeric minus angular/spiky characters.
 *
 * Named after the bouba/kiki effect, in which people match round-looking and
 * round-sounding words with round shapes. Excluded characters: k, v, w, x, z.
 *
 * 31 characters → ~4.95 bits per character.
 */
const ALPHABET = "0123456789abcdefghijlmnopqrstuy";

/** Generate a 13-character ID (~64.4 bits of entropy). Good for database records and file keys. */
export const id = customAlphabet(ALPHABET, 13);

/** Generate a 9-character ID (~44.6 bits of entropy). Good for public slugs and short codes, with a uniqueness check. Too short to be a secret. */
export const shortId = customAlphabet(ALPHABET, 9);

/** Generate a 7-character ID (~34.7 bits of entropy). Good for small sets, with a uniqueness check. Too short to be a secret. */
export const tinyId = customAlphabet(ALPHABET, 7);

/**
 * Create a custom ID generator with the boubakikid alphabet.
 *
 * @param length Number of characters in the generated ID.
 * @returns A function that generates IDs of the specified length.
 *
 * @example
 * ```ts
 * const token = createId(21);
 * console.log(token()); // "giq24o5trjsc88h7lbeaq"
 * ```
 */
export function createId(length: number) {
  return customAlphabet(ALPHABET, length);
}

/** The alphabet used by all generators. */
export { ALPHABET };
