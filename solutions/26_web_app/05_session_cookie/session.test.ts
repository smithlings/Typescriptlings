import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "./session.ts";

const users = new Map([
	["ada", "lovelace"],
	["linus", "torvalds"],
]);
const secret = "test-secret-not-for-production";

async function login(app: ReturnType<typeof createApp>, name: string): Promise<Response> {
	const password = users.get(name) ?? "";
	return app.request("/login", { method: "POST", body: new URLSearchParams({ name, password }) });
}

/** The name=value part of the session cookie a response sets. */
function sessionCookie(res: Response): string {
	const header = res.headers.getSetCookie().find((h) => h.startsWith("session="));
	assert.ok(header !== undefined, `want a Set-Cookie for "session", got ${JSON.stringify(res.headers.getSetCookie())}`);
	return header.split(";")[0] ?? "";
}

async function me(app: ReturnType<typeof createApp>, cookie: string): Promise<string> {
	const res = await app.request("/me", { headers: { cookie } });
	return `${res.status} ${await res.text()}`;
}

test("a user who signs in is recognised by the cookie they get", async () => {
	const app = createApp(users, secret);
	const res = await login(app, "ada");
	assert.equal(res.status, 303);
	assert.equal(await me(app, sessionCookie(res)), "200 signed in as ada");
});

test("the cookie does not say who the user is", async () => {
	const cookie = sessionCookie(await login(createApp(users, secret), "ada"));
	assert.ok(!cookie.includes("ada"), `the cookie ${cookie} contains the user name; anyone can write a cookie like it`);
});

test("a cookie someone wrote by hand is not a session", async () => {
	const app = createApp(users, secret);
	await login(app, "ada");
	for (const forged of ["session=ada", "session=linus", "session=admin"]) {
		assert.equal(await me(app, forged), "401 sign in first", `the cookie "${forged}" was accepted`);
	}
});

test("one session cookie does not help to guess another", async () => {
	const app = createApp(users, secret);
	const first = sessionCookie(await login(app, "ada")).slice("session=".length);
	const second = sessionCookie(await login(app, "linus")).slice("session=".length);
	assert.ok(first.length >= 20, `the cookie value "${first}" is short enough to guess; want at least 20 characters`);
	const different = [...second].filter((char, i) => char !== first[i]).length;
	assert.ok(
		different >= 10,
		`two sessions got "${first}" and "${second}", which differ in ${different} characters; whoever has one can guess the other`,
	);
});

test("an edited session cookie is refused", async () => {
	const app = createApp(users, secret);
	const cookie = sessionCookie(await login(app, "ada"));
	const edited = cookie.replace(/session=./, (s) => (s.endsWith("0") ? `${s.slice(0, -1)}1` : `${s.slice(0, -1)}0`));
	assert.notEqual(edited, cookie);
	assert.equal(await me(app, edited), "401 sign in first", `the edited cookie "${edited}" was accepted`);
});

test("after logout the old cookie no longer works", async () => {
	const app = createApp(users, secret);
	const cookie = sessionCookie(await login(app, "ada"));
	await app.request("/logout", { method: "POST", headers: { cookie } });
	assert.equal(
		await me(app, cookie),
		"401 sign in first",
		"a copy of the cookie taken before logout still signs in; the server must forget the session",
	);
});

test("the cookie is HttpOnly, Secure, SameSite=Lax and Path=/", async () => {
	const res = await login(createApp(users, secret), "ada");
	const header = res.headers.getSetCookie().find((h) => h.startsWith("session=")) ?? "";
	for (const attribute of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) {
		assert.ok(header.split("; ").includes(attribute), `want ${attribute} in: ${header}`);
	}
});

test("a wrong password gets no cookie", async () => {
	const app = createApp(users, secret);
	const res = await app.request("/login", {
		method: "POST",
		body: new URLSearchParams({ name: "ada", password: "guess" }),
	});
	assert.equal(res.status, 401);
	assert.equal(res.headers.getSetCookie().length, 0);
});
