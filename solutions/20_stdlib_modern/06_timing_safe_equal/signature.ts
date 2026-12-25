// Comparing a secret with === stops at the first byte that differs, so a
// wrong guess that shares a longer prefix takes a little longer to reject.
// Measured over many requests, that difference leaks the secret byte by
// byte. crypto.timingSafeEqual takes the same time whatever the contents:
//
//	timingSafeEqual(Buffer.from(a), Buffer.from(b)); // true or false
//
// Read its documentation for what it does with inputs it cannot compare.
// Use it for webhook signatures, API keys and reset tokens; never write
// your own constant-time comparison.
//
// Done when: `verifySignature` accepts the hex HMAC-SHA256 of the body and
// returns false, without throwing, for any other signature: another body's,
// a short one, an empty one, one that is not hex, or the right one with
// anything after it. The comparison takes constant time.
import { createHmac, timingSafeEqual } from "node:crypto";

/** Checks a webhook's signature: the hex HMAC-SHA256 of the raw body. */
export function verifySignature(body: string, signatureHex: string, secret: string): boolean {
	const expected = createHmac("sha256", secret).update(body).digest();
	// Buffer.from stops at the first character that is not hex, so check the text first.
	return /^[0-9a-f]{64}$/i.test(signatureHex) && timingSafeEqual(Buffer.from(signatureHex, "hex"), expected);
}
