import assert from "node:assert/strict";
import { test } from "node:test";
import { AccountRepository, postSignup, SignupService } from "./signup.ts";
import { type Driver, DriverError } from "./store.ts";

const NOW = Date.UTC(2026, 5, 1, 12);

function setup(insertAccount: Driver["insertAccount"]): {
	logged: unknown[];
	post: (body: unknown) => Promise<{ status: number; body: unknown }>;
} {
	const logged: unknown[] = [];
	const service = new SignupService({ repo: new AccountRepository({ insertAccount }), now: () => NOW });
	return { logged, post: (body) => postSignup(service, { error: (_msg, err) => logged.push(err) }, body) };
}

test("a valid signup is stored with the time from the injected clock", async () => {
	const { post } = setup(async () => {});
	assert.deepEqual(await post({ email: " Ada@Example.com " }), { status: 201, body: { email: "ada@example.com", createdAt: NOW } });
});

test("an invalid body is a 400", async () => {
	const { post } = setup(async () => {});
	for (const body of [null, {}, { email: 7 }, { email: "not an email" }]) {
		assert.equal((await post(body)).status, 400, `${JSON.stringify(body)} should be a 400`);
	}
});

test("a taken email is a 409 and is not logged", async () => {
	const { post, logged } = setup(async () => {
		throw new DriverError("UNIQUE_VIOLATION", "duplicate key");
	});
	assert.deepEqual(await post({ email: "ada@example.com" }), {
		status: 409,
		body: { error: "an account for ada@example.com already exists" },
	});
	assert.equal(logged.length, 0, "a taken email is a normal answer, not an error to log");
});

test("a database outage is a 500, logged once", async () => {
	const lost = new DriverError("CONNECTION_LOST", "connection terminated unexpectedly");
	const { post, logged } = setup(async () => {
		throw lost;
	});
	assert.equal((await post({ email: "ada@example.com" })).status, 500, "an outage was answered as if the email were taken");
	assert.deepEqual(logged, [lost]);
});
