import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { broadcast } from "./notify.ts";

test("one failing channel does not stop the others", async () => {
	const delivered: string[] = [];
	const report = await broadcast(
		{
			email: async (m) => void delivered.push(`email:${m}`),
			sms: async () => {
				throw new Error("sms gateway down");
			},
			push: async (m) => void delivered.push(`push:${m}`),
		},
		"deploy finished",
	);
	assert.deepEqual(report, { sent: ["email", "push"], failed: ["sms"] });
	assert.deepEqual(delivered, ["email:deploy finished", "push:deploy finished"]);
});

test("a slow channel does not hold up the others", async () => {
	const started: string[] = [];
	const email = Promise.withResolvers<void>();
	const channel = (name: string, done: Promise<void>) => (): Promise<void> => {
		started.push(name);
		return done;
	};
	const report = broadcast(
		{ email: channel("email", email.promise), sms: channel("sms", Promise.resolve()), push: channel("push", Promise.resolve()) },
		"deploy finished",
	);
	await setImmediate();
	assert.deepEqual(started, ["email", "sms", "push"], "email had not answered yet, and only these channels had been started");
	email.resolve();
	assert.deepEqual(await report, { sent: ["email", "sms", "push"], failed: [] });
});
