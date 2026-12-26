import assert from "node:assert/strict";
import { test } from "node:test";
import { parse } from "hono/utils/cookie";

interface Cookie {
	name: string;
	value: string;
	/** Without one, the cookie goes only to the host that set it. */
	domain?: string;
	host: string;
}

/** Keeps cookies in the order of RFC 6265: the older one is sent first, and a new value does not make a cookie younger. */
class Jar {
	readonly #cookies: Cookie[] = [];

	set(cookie: Cookie): void {
		const old = this.#cookies.find((c) => c.name === cookie.name && c.domain === cookie.domain && c.host === cookie.host);
		if (old) old.value = cookie.value;
		else this.#cookies.push(cookie);
	}

	remove(value: string): void {
		this.#cookies.splice(this.#cookies.findIndex((c) => c.value === value), 1);
	}

	header(host: string): string {
		const sent = this.#cookies.filter((c) => c.host === host || (c.domain !== undefined && `.${host}`.endsWith(`.${c.domain}`)));
		return sent.map((c) => `${c.name}=${c.value}`).join("; ");
	}
}

const site = "photoclub.example";
const forum = "forum.photoclub.example";
/** What the program of the club does. */
const sidOf = (header: string) => Object.fromEntries(header.split("; ").map((pair) => pair.split("="))).sid;

test("a visit to the forum hides the session, and signing in again helps until the next visit", () => {
	const jar = new Jar();
	jar.set({ name: "sid", value: "k3Qv81", host: site });
	assert.equal(sidOf(jar.header(site)), "k3Qv81");

	jar.set({ name: "sid", value: "77102", host: forum, domain: site });
	assert.equal(jar.header(site), "sid=k3Qv81; sid=77102");
	assert.equal(sidOf(jar.header(site)), "77102", "an unknown session");

	// Signing in deletes the old cookie and sets a new one, which is now younger than the one of the forum.
	jar.remove("k3Qv81");
	jar.set({ name: "sid", value: "Zp20aa", host: site });
	assert.equal(sidOf(jar.header(site)), "Zp20aa");

	jar.remove("77102");
	jar.set({ name: "sid", value: "77519", host: forum, domain: site });
	assert.equal(sidOf(jar.header(site)), "77519", "thrown out again");
});

test("another name is not touched by the forum", () => {
	const jar = new Jar();
	jar.set({ name: "__Host-sid", value: "k3Qv81", host: site });
	jar.set({ name: "sid", value: "77102", host: forum, domain: site });
	assert.equal(parse(jar.header(site))["__Host-sid"], "k3Qv81");
});

test("Hono takes the first of two", () => {
	assert.equal(parse("sid=first; sid=last").sid, "first");
});
