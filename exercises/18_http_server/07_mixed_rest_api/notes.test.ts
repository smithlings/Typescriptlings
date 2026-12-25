import assert from "node:assert/strict";
import { test } from "node:test";
import { inspect } from "node:util";
import { NoteService, notesApp } from "./notes.ts";

function setup(): { app: ReturnType<typeof notesApp>; logged: unknown[] } {
	const logged: unknown[] = [];
	return { app: notesApp(new NoteService(), (err) => logged.push(err)), logged };
}

function postNote(app: ReturnType<typeof notesApp>, body: unknown): Response | Promise<Response> {
	return app.request("/notes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

test("a note can be created, read, listed and deleted", async () => {
	const { app } = setup();
	const created = await postNote(app, { text: "  buy milk " });
	assert.equal(created.status, 201);
	assert.equal(created.headers.get("location"), "/notes/n1");
	assert.deepEqual(await (await app.request("/notes/n1")).json(), { id: "n1", text: "buy milk" });
	assert.deepEqual(await (await app.request("/notes")).json(), [{ id: "n1", text: "buy milk" }]);
	assert.equal((await app.request("/notes/n1", { method: "DELETE" })).status, 204);
});

test("a missing note is a 404, not a logged 500", async () => {
	const { app, logged } = setup();
	assert.equal((await app.request("/notes/n9")).status, 404);
	assert.equal((await app.request("/notes/n9", { method: "DELETE" })).status, 404);
	assert.equal(logged.length, 0);
});

test("bad note bodies are refused with 400", async () => {
	const { app } = setup();
	for (const body of [{}, { text: "" }, { text: "   " }, { text: 42 }, { text: "a".repeat(500) }]) {
		assert.equal((await postNote(app, body)).status, 400, `${JSON.stringify(body).slice(0, 40)} was accepted`);
	}
	assert.equal((await postNote(app, { text: "🦊".repeat(499) })).status, 201, "499 emoji are 499 characters");
	const family = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}";
	assert.equal((await postNote(app, { text: family.repeat(499) })).status, 201, `499 times ${family} is 499 characters to a person`);
	assert.equal((await postNote(app, { text: family.repeat(500) })).status, 400, `500 times ${family} is one character too many`);
});

test("an unexpected error is a 500 that leaks nothing, logged once", async () => {
	class BrokenService extends NoteService {
		override list(): never {
			throw new Error("connect postgres://admin:hunter2@db.example.com failed");
		}
	}
	const logged: unknown[] = [];
	const res = await notesApp(new BrokenService(), (err) => logged.push(err)).request("/notes");
	assert.equal(res.status, 500, `the database was down and GET /notes answered ${res.status}, want 500`);
	assert.equal((await res.text()).includes("hunter2"), false, "the error message went to the client, password and all");
	assert.equal(logged.length, 1, `the error was logged ${logged.length} times, want once`);
	assert.match(inspect(logged[0]), /connect postgres/, "the log does not say what went wrong");
});

test("responses carry security headers", async () => {
	const { app } = setup();
	assert.equal((await app.request("/notes")).headers.get("x-content-type-options"), "nosniff");
});
