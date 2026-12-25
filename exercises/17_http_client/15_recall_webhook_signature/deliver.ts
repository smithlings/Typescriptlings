// I AM NOT DONE

// Sends a webhook to a customer's endpoint. The body is signed with a
// secret both sides know: an HMAC-SHA256 of the exact body, in hex, in the
// x-signature header as "sha256=<hex>". The receiver computes the same HMAC
// and answers 401 when they differ, so a forged or altered event is
// refused. An HMAC is a short code made from a text and a secret, and nobody
// can make it without the secret. Hex writes each byte as two of the signs 0-9
// and a-f. The signing uses Web Crypto, which every runtime has. An idea
// from an earlier chapter is wrong in this code.
//
// Done when: `deliver` posts a `WebhookEvent` as JSON with a signature the
// receiver accepts, and resolves with the status of a 2xx answer.
export interface WebhookEvent {
	type: string;
	data: Record<string, unknown>;
}

async function sign(secret: string, body: string): Promise<string> {
	const bytes = new TextEncoder();
	const key = await crypto.subtle.importKey("raw", bytes.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	const mac = await crypto.subtle.sign("HMAC", key, bytes.encode(body));
	return new Uint8Array(mac).toHex();
}

export async function deliver(url: string, secret: string, event: WebhookEvent): Promise<number> {
	const body = JSON.stringify(event);
	const res = await fetch(url, {
		method: "POST",
		headers: { "content-type": "application/json", "x-signature": `sha256=${sign(secret, body)}` },
		body,
	});
	if (!res.ok) throw new Error(`POST ${url}: ${res.status}`);
	return res.status;
}
