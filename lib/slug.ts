import { customAlphabet } from "nanoid";

export const SLUG_LENGTH = 8;

// Lowercase alphanumerics with ambiguous characters removed: no 0, 1, i, l, o.
export const SLUG_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

const generate = customAlphabet(SLUG_ALPHABET, SLUG_LENGTH);

export const SLUG_PATTERN = /^[23456789abcdefghjkmnpqrstuvwxyz]{8}$/;

/** 8-character slug. Generated once at creation and never changed on edit. */
export function generateSlug(): string {
  return generate();
}

export function isSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}
