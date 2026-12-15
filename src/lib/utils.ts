const ALPHANUMERIC =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Generates a workspace public key in the format `pub_` + 16 random alphanumeric characters.
 * Uses rejection sampling on crypto.getRandomValues to avoid modulo bias.
 */
export function generatePublicKey(): string {
  const length = 16;
  const maxValid = Math.floor(256 / ALPHANUMERIC.length) * ALPHANUMERIC.length;
  let result = '';

  while (result.length < length) {
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < maxValid) {
        result += ALPHANUMERIC[byte % ALPHANUMERIC.length];
        if (result.length === length) break;
      }
    }
  }

  return `pub_${result}`;
}
