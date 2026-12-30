import { customAlphabet } from "nanoid";

/**
 * Soft alphabet: lowercase letters and digits that look round.
 *
 * Named after the bouba/kiki effect, in which people match round-looking and
 * round-sounding words with round shapes. Left out as spiky or straight:
 * k, v, w, x, y, z, i, l, 1, 4, 7. Left out as a look-alike of o: 0.
 *
 * 24 characters → ~4.58 bits per character.
 */
const ALPHABET = "235689abcdefghjmnopqrstu";

/** Generate a 14-character ID (~64.2 bits of entropy). Good for database records and file keys. */
export const id = customAlphabet(ALPHABET, 14);

/** Generate a 10-character ID (~45.8 bits of entropy). Good for public slugs and short codes, with a uniqueness check. Too short to be a secret. */
export const shortId = customAlphabet(ALPHABET, 10);

/** Generate an 8-character ID (~36.7 bits of entropy). Good for small sets, with a uniqueness check. Too short to be a secret. */
export const tinyId = customAlphabet(ALPHABET, 8);

/**
 * Create a custom ID generator with the boubakikid alphabet.
 *
 * @param length Number of characters in the generated ID.
 * @returns A function that generates IDs of the specified length.
 *
 * @example
 * ```ts
 * const token = createId(21);
 * console.log(token()); // "23raouhq65fe3ppdfnp9s"
 * ```
 */
export function createId(length: number) {
  return customAlphabet(ALPHABET, length);
}

/** The alphabet used by all generators. */
export { ALPHABET };
