import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { ConflictError, NotFoundError, UserRepository } from "./users.ts";

function open(t: TestContext): { db: DatabaseSync; repo: UserRepository } {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, display_name TEXT)");
	return { db, repo: new UserRepository(db) };
}

test("a created user can be found, with NULL mapped to undefined", (t) => {
	const { repo } = open(t);
	const ada = repo.create("ada@example.com", "Ada");
	const anon = repo.create("anon@example.com");
	assert.deepEqual(repo.find(ada.id), { id: ada.id, email: "ada@example.com", displayName: "Ada" });
	assert.deepEqual(repo.find(anon.id), { id: anon.id, email: "anon@example.com", displayName: undefined });
});

test("a duplicate email is a ConflictError that keeps the driver error as its cause", (t) => {
	const { repo } = open(t);
	repo.create("ada@example.com");
	assert.throws(
		() => repo.create("ada@example.com"),
		(err: unknown) => err instanceof ConflictError && Error.isError(err.cause),
		"callers should not need to know SQLite's error codes",
	);
});

test("other database errors pass through unchanged", (t) => {
	const { db, repo } = open(t);
	db.exec("DROP TABLE users");
	assert.throws(
		() => repo.create("ada@example.com"),
		(err: unknown) => !(err instanceof ConflictError) && /no such table/.test(String(err)),
	);
});

test("a missing user is a NotFoundError", (t) => {
	const { repo } = open(t);
	assert.throws(() => repo.find(42), NotFoundError);
});
