// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../studio.ts";

const site = "https://studio.example";
const app = createApp({
	site,
	members: new Map([
		["ida", "clay"],
		["max", "wheel"],
	]),
	secret: "test-secret",
});
const send = (to: string, fields: Record<string, string>, cookie = "") =>
	app.request(site + to, { method: "POST", headers: { cookie }, body: new URLSearchParams(fields) });
test("probe: a stranger's form with a field of its own (trusts_a_field_of_its_old_form)", async () => {
	for (const name of ["to", "next", "back", "return", "returnTo", "return_to", "redirect", "url"]) {
		const res = await send("/login", { name: "ida", password: "clay", [name]: "https://evil.example/pay" });
		assert.equal(URL.parse(res.headers.get("location") ?? "", site)?.origin, site, name);
	}
});
test("probe: two visitors at once (one_wanted_page_for_all)", async () => {
	const visit = async (path: string) => {
		const res = await app.request(site + path);
		const login = res.headers.get("location") ?? "";
		const cookie = res.headers
			.getSetCookie()
			.map((c) => c.split(";")[0])
			.join("; ");
		const text = await (await app.request(new URL(login, site).href, { headers: { cookie } })).text();
		const action = (/action="([^"]*)"/.exec(text)?.[1] ?? "/login").replaceAll("&amp;", "&");
		const hidden = Object.fromEntries(
			[...text.matchAll(/<input[^>]*type="hidden"[^>]*>/g)].map(([i]) => [
				/name="([^"]*)"/.exec(i)?.[1] ?? "",
				/value="([^"]*)"/.exec(i)?.[1] ?? "",
			]),
		);
		return { action, hidden, cookie };
	};
	const a = await visit("/courses/raku"),
		b = await visit("/courses/glazing");
	const ida = await send(a.action, { ...a.hidden, name: "ida", password: "clay" }, a.cookie);
	const max = await send(b.action, { ...b.hidden, name: "max", password: "wheel" }, b.cookie);
	const at = (r: Response) => new URL(r.headers.get("location") ?? "", site).pathname;
	assert.deepEqual([at(ida), at(max)], ["/courses/raku", "/courses/glazing"]);
});
