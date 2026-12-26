import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEvent } from "./webhook.ts";

test("a well-formed event is parsed", () => {
	assert.deepEqual(parseEvent('{"id":"evt_1","amountCents":1200}'), { id: "evt_1", amountCents: 1200 });
});

test("events of the wrong shape are refused", () => {
	for (const body of [
		'{"id":1,"amountCents":1200}',
		'{"id":"evt_2"}',
		'{"id":"evt_3","amountCents":"1200"}',
		'{"id":"evt_4","amountCents":12.5}',
		'{"id":"evt_5","amountCents":null}',
		"null",
		"[]",
	]) {
		assert.equal(parseEvent(body), undefined, `${body} should be refused`);
	}
});
