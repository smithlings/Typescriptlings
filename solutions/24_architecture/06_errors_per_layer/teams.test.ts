import assert from "node:assert/strict";
import { test } from "node:test";
import { type Driver, DriverError } from "./driver.ts";
import { ConflictError } from "./errors.ts";
import { createTeam, type Reply } from "./handler.ts";
import { TeamRepository } from "./repository.ts";
import { TeamService } from "./service.ts";

function setup(insert: Driver["insert"]): { logged: unknown[]; call: (slug: string) => Promise<Reply> } {
	const logged: unknown[] = [];
	const service = new TeamService(new TeamRepository({ insert }));
	return { logged, call: (slug) => createTeam(service, { error: (_msg, err) => logged.push(err) }, slug) };
}

const duplicate = new DriverError("UNIQUE_VIOLATION", 'duplicate key value violates unique constraint "teams_slug_key"');

test("a new team is created", async () => {
	const { call } = setup(async () => {});
	assert.deepEqual(await call("acme"), { status: 201, body: { slug: "acme" } });
});

test("a taken slug is a 409 naming the slug, and is not logged", async () => {
	const { call, logged } = setup(async () => {
		throw duplicate;
	});
	assert.deepEqual(
		await call("acme"),
		{ status: 409, body: { error: "team acme already exists" } },
		"a taken slug should be a 409 that names the slug",
	);
	assert.equal(logged.length, 0, "a taken slug is a normal answer, not an error to log");
});

test("a lost connection is a 500, logged once with the driver's own error", async () => {
	const lost = new DriverError("CONNECTION_LOST", "connection terminated unexpectedly");
	const { call, logged } = setup(async () => {
		throw lost;
	});
	assert.equal((await call("acme")).status, 500);
	assert.deepEqual(logged, [lost], "the logged error should be the driver's own CONNECTION_LOST error, unchanged");
});

test("the conflict keeps the driver error as its cause", async () => {
	const repo = new TeamRepository({
		insert: async () => {
			throw duplicate;
		},
	});
	await assert.rejects(repo.insert("acme"), (err: unknown) => err instanceof ConflictError && err.cause === duplicate);
});
