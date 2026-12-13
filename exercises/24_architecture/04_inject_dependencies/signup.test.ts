import assert from "node:assert/strict";
import { test } from "node:test";
import type { Mailer } from "./mailer.ts";
import { SignupService } from "./signup.ts";
import { MemoryUserStore } from "./users.ts";

function fakeMailer(): Mailer & { sent: string[] } {
	const sent: string[] = [];
	return { sent, send: async (to, subject) => void sent.push(`${to}: ${subject}`) };
}

test("a new user is stored and sent a welcome mail", async () => {
	const mailer = fakeMailer();
	const service = new SignupService({ users: new MemoryUserStore(), mailer });
	assert.equal(await service.signup("ada@example.com"), "created");
	assert.deepEqual(mailer.sent, ["ada@example.com: Welcome to example.com"]);
});

test("signing up twice is refused without a second mail", async () => {
	const mailer = fakeMailer();
	const service = new SignupService({ users: new MemoryUserStore(), mailer });
	await service.signup("ada@example.com");
	assert.equal(await service.signup("ada@example.com"), "exists");
	assert.equal(mailer.sent.length, 1);
});

test("two services with their own stores share nothing", async () => {
	const a = new SignupService({ users: new MemoryUserStore(), mailer: fakeMailer() });
	const b = new SignupService({ users: new MemoryUserStore(), mailer: fakeMailer() });
	await a.signup("grace@example.com");
	assert.equal(await b.signup("grace@example.com"), "created", "state leaked between instances through a module-level store");
});
