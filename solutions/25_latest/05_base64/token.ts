// Uint8Array now converts to and from base64 and hex without Buffer or the
// btoa/atob pair. btoa works on strings of bytes, not bytes, and only does
// the standard alphabet, whose "+" and "/" and "=" padding break inside URLs
// and cookies. The new methods take the URL-safe alphabet as an option:
//
//	bytes.toBase64({ alphabet: "base64url", omitPadding: true });
//	Uint8Array.fromBase64(text, { alphabet: "base64url" });
//	bytes.toHex();
//
// They work the same in browsers, Deno and Bun, so shared code needs no
// Buffer polyfill.
//
// TODO:
//  1. Encode and decode tokens as unpadded base64url.
export function encodeToken(bytes: Uint8Array): string {
	return bytes.toBase64({ alphabet: "base64url", omitPadding: true });
}

export function decodeToken(token: string): Uint8Array {
	return Uint8Array.fromBase64(token, { alphabet: "base64url" });
}
