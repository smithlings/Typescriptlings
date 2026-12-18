import assert from "node:assert/strict";
import { test } from "node:test";
import { withDefaults } from "./request.ts";

function ids(): () => string {
	let n = 0;
	return () => `req_${++n}`;
}

const defaults = { userAgent: "acme-client/2.1", requestId: ids() };

test("the defaults are filled in and a header the caller set is kept", () => {
	const request = withDefaults(
		{ url: "https://api.example.com/invoices", method: "GET", headers: { accept: "text/csv" } },
		{ userAgent: "acme-client/2.1", requestId: ids() },
	);
	assert.deepEqual(request.headers, {
		"user-agent": "acme-client/2.1",
		accept: "text/csv",
		"x-request-id": "req_1",
	});
	assert.equal(request.url, "https://api.example.com/invoices");
});

test("a base request used for two calls gets a new request id each time", () => {
	const base = { url: "https://api.example.com/invoices", method: "GET", headers: {} };
	const first = withDefaults(base, defaults);
	const second = withDefaults(base, defaults);
	assert.notEqual(
		first.headers["x-request-id"],
		second.headers["x-request-id"],
		"two calls share one request id, so their logs cannot be told apart",
	);
	assert.deepEqual(base.headers, {}, "the caller's base request gained headers it never set");
});

test("a frozen base request is accepted", () => {
	const base = Object.freeze({
		url: "https://api.example.com/health",
		method: "GET",
		headers: Object.freeze({}),
	});
	assert.doesNotThrow(() => withDefaults(base, defaults), "a caller's frozen request made the client throw");
});
