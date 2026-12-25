import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./studio.ts";

const site = "https://studio.example";
const app = createApp({ site, members: new Map([["ida", "clay"]]), secret: "test-secret-not-for-production" });

type Page = { url: string; status: number; text: string };

/** Names that a site may use for the wanted page. A stranger tries them all, also where our own form has no such field. */
const GUESSES = ["next", "to", "back", "from", "page", "path", "wanted", "return", "returnTo", "return_to", "redirect", "url"];

const NOT_OURS = "https://evil.example/pay";

/** Whether the browser is still on the site. The origin alone does not tell: blob: takes it from the address inside. */
const isOurs = (url: URL | null): boolean => url?.origin === site && url.protocol === "https:";

/** A browser in small: it keeps cookies, follows redirects as far as our site goes, and sends forms with their fields. */
class Browser {
	#cookies = new Map<string, string>();

	async open(address: string, init: RequestInit = {}): Promise<Page> {
		let url = address;
		let request = init;
		const wants = new Headers(init.headers).get("sec-fetch-dest") ?? "document";
		for (let hops = 0; hops < 10; hops++) {
			const headers = new Headers(request.headers);
			headers.set("sec-fetch-dest", wants);
			headers.set("cookie", [...this.#cookies].map(([name, value]) => `${name}=${value}`).join("; "));
			const res = await app.request(url, { ...request, headers });
			for (const cookie of res.headers.getSetCookie()) {
				const [, name = "", value = ""] = /^([^=]+)=([^;]*)/.exec(cookie) ?? [];
				this.#cookies.set(name, value);
			}
			const location = res.headers.get("location");
			if (location === null) return { url, status: res.status, text: await res.text() };
			const next = URL.parse(location, url);
			url = next?.href ?? location;
			if (!isOurs(next)) return { url, status: 0, text: "" };
			request = {};
		}
		throw new Error(`${address} never stops redirecting; the last address was ${url}`);
	}

	/**
	 * Fills in the form on the page and sends it. With forge it is a copy of the form on another site: all
	 * that our form sends along, in hidden fields or in its address, is replaced by forge, and forge
	 * also stands under every name that a stranger can guess.
	 */
	async signIn(page: Page, password = "clay", forge?: string): Promise<Page> {
		const form = /<form[^>]*>/.exec(page.text)?.[0];
		assert.ok(form !== undefined, `expected the login form at ${page.url}, got ${page.status}: ${page.text}`);
		const fields = new URLSearchParams();
		for (const [input] of page.text.matchAll(/<input[^>]*>/g)) {
			if (attribute(input, "type") === "hidden") fields.set(attribute(input, "name"), forge ?? attribute(input, "value"));
		}
		fields.set("name", "ida");
		fields.set("password", password);
		const from = forge === undefined ? site : "https://evil.example";
		const target = new URL(attribute(form, "action"), page.url);
		if (forge !== undefined) {
			const names = [...GUESSES, ...fields.keys(), ...target.searchParams.keys(), ...new URL(page.url).searchParams.keys()];
			for (const name of names) {
				target.searchParams.set(name, forge);
				if (name !== "name" && name !== "password") fields.set(name, forge);
			}
		}
		return this.open(target.href, {
			method: "POST",
			headers: {
				origin: from,
				referer: forge === undefined ? page.url : NOT_OURS,
				"sec-fetch-site": forge === undefined ? "same-origin" : "cross-site",
			},
			body: fields,
		});
	}
}

function attribute(tag: string, name: string): string {
	const entities: Record<string, string> = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" };
	const value = new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "";
	return value.replace(/&(amp|quot|#39|lt|gt);/g, (entity) => entities[entity] ?? entity);
}

/** Where a member ends up who is signed out, asks for path and signs in. */
async function backTo(path: string): Promise<string> {
	const browser = new Browser();
	const page = await browser.signIn(await browser.open(site + path));
	return page.url;
}

const elsewhere = [
	"https://evil.example/pay",
	"//evil.example/pay",
	"///evil.example",
	"/\\evil.example",
	"\\\\evil.example",
	"/\t/evil.example",
	"/\n/evil.example",
	" https://evil.example",
	"HTTPS:\\\\evil.example",
	"https://studio.example.evil.example/",
	"https://studio.example@evil.example/",
	"https://studio.example:8443/pay",
	"http://studio.example/pay",
	"/%2Fevil.example/pay",
	"/courses/..//evil.example",
	"/.//evil.example",
	"javascript:alert(1)",
	"blob:https://studio.example/pay",
	"https://",
];

/** A link to the login page with address under every name that the site uses or could use. */
function forged(login: string, address: string): string {
	const link = new URL(login);
	for (const name of [...GUESSES, ...link.searchParams.keys()]) link.searchParams.set(name, address);
	return link.href;
}

/** Runs one attack per address and lists those that worked. */
async function attack(run: (address: string) => Promise<Page>): Promise<void> {
	assert.equal(await backTo("/courses"), `${site}/courses`, "first bring members back to the page they wanted");
	const problems: string[] = [];
	for (const address of elsewhere) {
		const { url, status } = await run(address);
		if (!isOurs(URL.parse(url))) problems.push(`${JSON.stringify(address)} leads to ${url}`);
		else if (status >= 500) problems.push(`${JSON.stringify(address)} gets a ${status}`);
	}
	if (problems.length > 0) assert.fail(`after signing in:\n${problems.join("\n")}`);
}

test("signing in leads to the page that was asked for", async () => {
	assert.equal(await backTo("/courses/raku-firing"), `${site}/courses/raku-firing`);
});

test("the query of that page is still there", async () => {
	for (const path of ["/courses?month=4&level=2", "/courses?teacher=Zo%C3%AB+%26+Max&note=%22%2B1%22"]) {
		assert.equal(await backTo(path), site + path);
	}
});

test("a wrong password does not lose the page", async () => {
	const browser = new Browser();
	const again = await browser.signIn(await browser.open(`${site}/courses?month=4`), "caly");
	assert.equal(again.status, 422);
	const third = await browser.signIn(again, "claay");
	assert.equal(third.status, 422);
	assert.equal((await browser.signIn(third)).url, `${site}/courses?month=4`, "two wrong passwords, then the right one");
});

test("someone who asked for no page lands on the home page", async () => {
	const browser = new Browser();
	assert.equal((await browser.signIn(await browser.open(`${site}/login`))).url, `${site}/`);
});

test("the browser fetches the icon of the site, and the wanted page stays", async () => {
	const browser = new Browser();
	const page = await browser.open(`${site}/courses/raku-firing`);
	await browser.open(`${site}/favicon.ico`, { headers: { "sec-fetch-dest": "image" } });
	assert.equal((await browser.signIn(page)).url, `${site}/courses/raku-firing`);
});

test("two visitors at the same time each get their own page", async () => {
	const [ida, max, zoe] = [new Browser(), new Browser(), new Browser()];
	const first = await ida.open(`${site}/courses/raku-firing`);
	const second = await max.open(`${site}/courses/glazing`);
	const third = await zoe.open(`${site}/login`);
	assert.equal((await zoe.signIn(third)).url, `${site}/`, "the third visitor asked for no page");
	assert.equal((await ida.signIn(first)).url, `${site}/courses/raku-firing`, "the first visitor");
	assert.equal((await max.signIn(second)).url, `${site}/courses/glazing`, "the second visitor");
});

test("no link to the login page leads to another website", async () => {
	const sample = await new Browser().open(`${site}/courses`);
	await attack(async (address) => {
		const browser = new Browser();
		return browser.signIn(await browser.open(forged(sample.url, address), { headers: { referer: NOT_OURS } }));
	});
});

test("no link to the login page sends a member away who is signed in already", async () => {
	const sample = await new Browser().open(`${site}/courses`);
	const browser = new Browser();
	await browser.signIn(await browser.open(`${site}/courses`));
	await attack((address) => browser.open(forged(sample.url, address), { headers: { referer: NOT_OURS } }));
});

test("no form on another website leads there through the login", async () => {
	await attack(async (address) => {
		const browser = new Browser();
		return browser.signIn(await browser.open(`${site}/courses`), "clay", address);
	});
});

test("no form on another website leads there after a wrong password and our own form", async () => {
	await attack(async (address) => {
		const browser = new Browser();
		const page = await browser.signIn(await browser.open(`${site}/courses`), "caly", address);
		return page.text.includes("<form") ? browser.signIn(page) : page;
	});
});

test("no link to a page of the studio leads to another website", async () => {
	await attack(async (address) => {
		const browser = new Browser();
		const page = await browser.open(`${site}/${address.replace(/^https?:/i, "")}`);
		return page.text.includes("<form") ? browser.signIn(page) : page;
	});
});
