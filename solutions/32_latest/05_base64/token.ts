// Base64 writes bytes as letters, digits and two signs, so they can travel as text.
// Uint8Array now converts to and from base64 and hex without Buffer or the
// btoa/atob pair. btoa works on strings of bytes, not bytes, and only does
// the standard alphabet, whose "+" and "/" and "=" padding break inside URLs
// and cookies. The new methods take an options object that can choose
// another alphabet and leave the padding off:
//
//	const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
//	digest.toHex(); // "9f86d0..."
//	Uint8Array.fromBase64("aGVsbG8="); // the bytes of "hello"
//
// They work the same in browsers, Deno and Bun, so shared code needs no
// Buffer polyfill.
//
// Done when: `encodeToken` gives unpadded URL-safe base64 and `decodeToken`
// turns it back into the same bytes.
export function encodeToken(bytes: Uint8Array): string {
	return bytes.toBase64({ alphabet: "base64url", omitPadding: true });
}

export function decodeToken(token: string): Uint8Array {
	return Uint8Array.fromBase64(token, { alphabet: "base64url" });
}
