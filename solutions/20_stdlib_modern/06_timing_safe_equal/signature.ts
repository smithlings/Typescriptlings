// Comparing a secret with === stops at the first byte that differs, so a
// wrong guess that shares a longer prefix takes a little longer to reject.
// Measured over many requests, that difference leaks the secret byte by
// byte. crypto.timingSafeEqual takes the same time whatever the contents.
//
// It throws a RangeError when the two buffers differ in length, so check the
// length first. That is safe: the length of an HMAC is public.
//
//	given.length === expected.length && timingSafeEqual(given, expected)
//
// Use it for webhook signatures, API keys and reset tokens. Never write your
// own constant-time comparison.
//
// TODO:
//  1. Return false for a signature of the wrong length instead of letting
//     timingSafeEqual throw.
import { createHmac, timingSafeEqual } from "node:crypto";

/** Checks a webhook's signature: the hex HMAC-SHA256 of the raw body. */
export function verifySignature(body: string, signatureHex: string, secret: string): boolean {
	const expected = createHmac("sha256", secret).update(body).digest();
	const given = Buffer.from(signatureHex, "hex");
	return given.length === expected.length && timingSafeEqual(given, expected);
}
