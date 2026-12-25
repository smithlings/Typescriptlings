import assert from "node:assert/strict";
import { test } from "node:test";
import { firstPage, type Notice } from "./feed.ts";

function* notices(prefix: string, count: number, pulled: { n: number }): Generator<Notice> {
	for (let i = 1; i <= count; i++) {
		pulled.n++;
		yield { id: `${prefix}_${i}`, text: `${prefix} notice ${i}` };
	}
}

const pinned: Notice[] = [{ id: "pin_1", text: "Maintenance on Sunday" }];

test("the page lists pinned, then unread, then older notices", () => {
	const page = firstPage(pinned, notices("unread", 2, { n: 0 }), notices("older", 50, { n: 0 }), 5);
	assert.deepEqual(
		page.map((n) => n.id),
		["pin_1", "unread_1", "unread_2", "older_1", "older_2"],
	);
});

test("older notices are read only as far as the page needs", () => {
	const pulled = { n: 0 };
	firstPage(pinned, notices("unread", 2, { n: 0 }), notices("older", 100_000, pulled), 5);
	assert.equal(pulled.n, 2, `read ${pulled.n} older notices for a page that shows 2 of them`);
});

test("a page larger than the feed returns everything", () => {
	const page = firstPage(pinned, [], notices("older", 1, { n: 0 }), 10);
	assert.deepEqual(
		page.map((n) => n.id),
		["pin_1", "older_1"],
	);
});
