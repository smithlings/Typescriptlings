import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { createApp } from "./app.ts";

const site = "https://notes.example.com";
const users = new Map([
	["ada", "lovelace"],
	["linus", "torvalds"],
]);

function newApp() {
	return createApp({ db: new DatabaseSync(":memory:"), users, secret: "test-secret-not-for-production" });
}
type App = ReturnType<typeof newApp>;

/** Sends one request as a form from the app's own pages. */
function send(app: App, method: string, path: string, cookie = "", form?: Record<string, string>): Promise<Response> {
	const headers: Record<string, string> = { "sec-fetch-site": "same-origin", origin: site };
	if (cookie !== "") headers.cookie = cookie;
	return Promise.resolve(
		app.request(`${site}${path}`, { method, headers, body: form === undefined ? undefined : new URLSearchParams(form) }),
	);
}

async function login(app: App, name: string): Promise<string> {
	const res = await send(app, "POST", "/login", "", { name, password: users.get(name) ?? "" });
	const cookie = res.headers.getSetCookie().find((h) => h.startsWith("session="));
	assert.ok(cookie !== undefined, `POST /login as ${name}: ${res.status}, no session cookie`);
	return cookie.split(";")[0] ?? "";
}

/** Adds a note and returns the path it redirects to. */
async function addNote(app: App, cookie: string, title: string): Promise<string> {
	const res = await send(app, "POST", "/notes", cookie, { title });
	assert.equal(res.status, 303, `POST /notes ${JSON.stringify(title)}`);
	return res.headers.get("location") ?? "";
}

test("a visitor who is not signed in is sent to the login page", async () => {
	const res = await send(newApp(), "GET", "/");
	assert.equal(res.status, 303);
	assert.equal(res.headers.get("location"), "/login");
});

test("a wrong password shows the form again with the name kept", async () => {
	const res = await send(newApp(), "POST", "/login", "", { name: "ada", password: "guess" });
	assert.equal(res.status, 422);
	assert.ok((await res.text()).includes('value="ada"'));
});

test("a new note is added with Post/Redirect/Get and listed", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const path = await addNote(app, ada, "Buy milk");
	assert.match(path, /^\/notes\/\d+$/);
	assert.ok((await (await send(app, "GET", path, ada)).text()).includes("<h1>Buy milk</h1>"));
	assert.ok((await (await send(app, "GET", "/", ada)).text()).includes(`<a href="${path}">Buy milk</a>`));
});

test("an empty title comes back with 422 and what was typed", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const res = await send(app, "POST", "/notes", ada, { title: "   " });
	assert.equal(res.status, 422);
	const page = await res.text();
	assert.ok(page.includes("Give the note a title.") && page.includes('value="   "'), page);
});

test("a title with special characters shows exactly as typed", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const path = await addNote(app, ada, 'Q&A: "<script>" tags');
	const show = await (await send(app, "GET", path, ada)).text();
	assert.ok(
		show.includes("<h1>Q&amp;A: &quot;&lt;script&gt;&quot; tags</h1>"),
		`want the heading escaped once, so the browser shows Q&A: "<script>" tags; got:\n${show}`,
	);
	const list = await (await send(app, "GET", "/", ada)).text();
	assert.ok(!list.includes("&amp;amp;") && !list.includes("&amp;lt;"), `the list shows escape codes to the user:\n${list}`);
});

test("one user cannot see or delete another user's notes", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const linus = await login(app, "linus");
	const path = await addNote(app, ada, "Ada's plans");
	assert.ok(!(await (await send(app, "GET", "/", linus)).text()).includes("Ada's plans"));
	assert.equal((await send(app, "GET", path, linus)).status, 404);
	assert.equal((await send(app, "POST", `${path}/delete`, linus)).status, 404);
	assert.equal((await send(app, "GET", path, ada)).status, 200, "ada's note should survive linus's delete");
});

test("the owner can delete a note", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const path = await addNote(app, ada, "Old idea");
	assert.equal((await send(app, "POST", `${path}/delete`, ada)).status, 303);
	assert.equal((await send(app, "GET", path, ada)).status, 404);
});

test("after logout the session cookie is dead", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	await send(app, "POST", "/logout", ada);
	assert.equal((await send(app, "GET", "/", ada)).headers.get("location"), "/login");
});

test("another site cannot add a note", async () => {
	const app = newApp();
	const ada = await login(app, "ada");
	const res = await app.request(`${site}/notes`, {
		method: "POST",
		headers: { cookie: ada, "sec-fetch-site": "cross-site", origin: "https://evil.invalid" },
		body: new URLSearchParams({ title: "spam" }),
	});
	assert.equal(res.status, 403);
	assert.ok(!(await (await send(app, "GET", "/", ada)).text()).includes("spam"));
});
