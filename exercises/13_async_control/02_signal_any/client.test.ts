import assert from "node:assert/strict";
import { test } from "node:test";
import { type Fetch, getJson } from "./client.ts";

function recordingFetch(): { fetch: Fetch; received: () => AbortSignal } {
	let received: AbortSignal | undefined;
	return {
		fetch: async (_url, init) => {
			received = init.signal;
			return Response.json({ ok: true });
		},
		received: () => {
			assert.ok(received, "fetch was not called");
			return received;
		},
	};
}

test("the request's signal aborts when the caller aborts", async () => {
	const { fetch, received } = recordingFetch();
	const caller = new AbortController();
	await getJson(fetch, "https://api.example.com/status", { signal: caller.signal, timeout: new AbortController().signal });
	assert.equal(received().aborted, false);
	caller.abort();
	assert.equal(received().aborted, true, "the caller's abort did not reach the request");
});

test("the request's signal aborts when the timeout fires", async () => {
	const { fetch, received } = recordingFetch();
	const timeout = new AbortController();
	await getJson(fetch, "https://api.example.com/status", { signal: new AbortController().signal, timeout: timeout.signal });
	timeout.abort(new DOMException("signal timed out", "TimeoutError"));
	assert.equal(received().aborted, true, "the timeout did not reach the request");
	assert.equal((received().reason as DOMException).name, "TimeoutError");
});
