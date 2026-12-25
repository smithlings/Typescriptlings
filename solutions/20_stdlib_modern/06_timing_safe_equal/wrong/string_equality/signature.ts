// Wrong: compares the hex strings with ===, which stops at the first difference
// Caught by: the comparison takes the same time for every wrong guess
import { createHmac } from "node:crypto";

/** Checks a webhook's signature: the hex HMAC-SHA256 of the raw body. */
export function verifySignature(body: string, signatureHex: string, secret: string): boolean {
	const expected = createHmac("sha256", secret).update(body).digest("hex");
	return signatureHex === expected;
}
