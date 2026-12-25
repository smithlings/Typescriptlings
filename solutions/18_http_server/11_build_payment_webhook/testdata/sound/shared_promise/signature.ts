import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Whether signature is the HMAC-SHA256 of text in hex. It takes the same time for
 * every wrong signature; 20_stdlib_modern shows why that matters.
 */
export function isSignatureOf(text: string, signature: string, secret: string): boolean {
	// Compared as text: Buffer.from(signature, "hex") would drop everything after the last hex digit.
	const expected = Buffer.from(createHmac("sha256", secret).update(text).digest("hex"));
	const given = Buffer.from(signature);
	return given.length === expected.length && timingSafeEqual(given, expected);
}
