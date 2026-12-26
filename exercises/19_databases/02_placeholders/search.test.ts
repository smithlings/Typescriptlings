import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { customersNamed } from "./search.ts";

function open(t: TestContext): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE customers (name TEXT NOT NULL, email TEXT NOT NULL)");
	db.exec(`INSERT INTO customers VALUES
		('Ada', 'ada@example.com'),
		('Grace', 'grace@example.com'),
		('O''Brien', 'obrien@example.com')`);
	return db;
}

test("customers are found by name", (t) => {
	assert.deepEqual(customersNamed(open(t), "Ada"), ["ada@example.com"]);
});

test("a name with a quote in it is just a name", (t) => {
	assert.deepEqual(customersNamed(open(t), "O'Brien"), ["obrien@example.com"]);
});

test("the name is sent apart from the SQL text", (t) => {
	const db = open(t);
	const prepare = t.mock.method(db, "prepare");
	customersNamed(db, "Grace");
	for (const call of prepare.mock.calls) {
		const sql = String(call.arguments[0]);
		assert.ok(!sql.includes("Grace"), `searching for "Grace" put the name inside the SQL: ${sql}`);
	}
});

test("an injection attempt matches nothing", (t) => {
	assert.deepEqual(customersNamed(open(t), "' OR '1'='1"), [], "the input rewrote the query and returned every customer");
});
