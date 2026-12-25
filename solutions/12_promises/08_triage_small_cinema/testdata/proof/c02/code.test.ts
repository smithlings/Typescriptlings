import assert from "node:assert/strict";
import { test } from "node:test";
import { Seats } from "./code.ts";

test("two clicks at the same time, one seat", async () => {
	const mail = Promise.withResolvers<void>();
	const mails: string[] = [];
	const seats = new Seats((guest) => {
		mails.push(guest);
		return mail.promise;
	});
	const both = Promise.all([seats.book("F7", "Ada"), seats.book("F7", "Ben")]);
	mail.resolve();
	assert.deepEqual(await both, [true, false]);
	assert.deepEqual(mails, ["Ada"]);
});
