import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { contact, mayCall, withoutPhone } from "./contacts.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE contacts (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, wish TEXT)");
	db.exec(`INSERT INTO contacts VALUES
		(1, 'Ada', '+44 20 7946 0000', NULL),
		(2, 'Grace', NULL, 'no calls'),
		(3, 'Linus', '+44 20 7946 0001', 'mornings only'),
		(4, 'Mary', NULL, NULL)`);
	return db;
}

test("a contact with a phone keeps it", (t) => {
	assert.deepEqual(contact(open(t), 1), { name: "Ada", phone: "+44 20 7946 0000" });
});

test("a NULL phone becomes undefined", (t) => {
	assert.deepEqual(contact(open(t), 2), { name: "Grace", phone: undefined }, 'String(null) is "null", and null is not undefined');
});

test("the people without a phone are found", (t) => {
	assert.deepEqual(withoutPhone(open(t)), ["Grace", "Mary"]);
});

test("whoever has said nothing may be called", (t) => {
	assert.deepEqual(mayCall(open(t)), ["Ada", "Linus", "Mary"], "only Grace has said no");
});
