// Wrong: Buffer.from drops everything after the last hex pair, so junk after a good signature is accepted
// Caught by: the right signature with something after it is refused
import { createHmac, timingSafeEqual } from "node:crypto";

/** Checks a webhook's signature: the hex HMAC-SHA256 of the raw body. */
export function verifySignature(body: string, signatureHex: string, secret: string): boolean {
	const expected = createHmac("sha256", secret).update(body).digest();
	const given = Buffer.from(signatureHex, "hex");
	return given.length === expected.length && timingSafeEqual(given, expected);
}
