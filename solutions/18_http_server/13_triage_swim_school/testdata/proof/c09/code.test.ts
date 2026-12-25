import assert from "node:assert/strict";
import { test } from "node:test";
import { loginGuard } from "./code.ts";

function login(proxy: (sent: string | undefined) => string | undefined) {
	const wrong = new Map<string, number>();
	const app = loginGuard(wrong);
	app.post("/login", (c) => {
		const address = c.req.header("x-forwarded-for") ?? "unknown";
		wrong.set(address, (wrong.get(address) ?? 0) + 1);
		return c.text("wrong password", 401);
	});
	return async (sent?: string) => {
		const seen = proxy(sent);
		return (await app.request("/login", { method: "POST", headers: seen === undefined ? {} : { "x-forwarded-for": seen } })).status;
	};
}

test("with a proxy that replaces the header, the sixth try is refused", async () => {
	const attempt = login(() => "203.0.113.9");
	for (let i = 0; i < 5; i++) assert.equal(await attempt(`10.0.0.${i}`), 401);
	assert.equal(await attempt("10.0.0.99"), 429);
});

test("when the visitor's text gets through, there is no limit", async () => {
	for (const proxy of [(sent?: string) => sent, (sent?: string) => `${sent}, 203.0.113.9`]) {
		const attempt = login(proxy);
		for (let i = 0; i < 20; i++) assert.equal(await attempt(`10.0.0.${i}`), 401);
	}
});

test("without a header, everybody shares one count", async () => {
	const attempt = login(() => undefined);
	for (let i = 0; i < 5; i++) await attempt();
	assert.equal(await attempt(), 429);
});
