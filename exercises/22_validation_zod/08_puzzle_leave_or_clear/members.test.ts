import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { type Member, updateMember } from "./members.ts";

const ida: Member = { name: "Ida", phone: "0151 234", about: "I like snow" };

function club(t: TestContext) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, about TEXT, role TEXT NOT NULL)");
	const add = db.prepare("INSERT INTO members VALUES (?, ?, ?, ?, 'member')");
	add.run(7, ida.name, ida.phone, ida.about);
	add.run(8, "Noor", null, null);
	const row = (id: number) => ({ ...db.prepare("SELECT name, phone, about, role FROM members WHERE id = ?").get(id) });
	return { db, row };
}

/** Sends one change for Ida and expects the answer and the table to agree. */
function changes(t: TestContext, text: string, want: Partial<Member>): void {
	const { db, row } = club(t);
	const answer = updateMember(db, 7, text);
	assert.deepEqual(row(7), { ...ida, ...want, role: "member" }, `Ida's row after ${text}`);
	assert.deepEqual({ ...answer }, { ...ida, ...want }, `the answer to ${text}`);
	assert.deepEqual(row(8), { name: "Noor", phone: null, about: null, role: "member" }, "Noor asked for nothing");
}

test("a text replaces the old one, and the rest stays", (t) => {
	changes(t, '{"phone":"0160 999"}', { phone: "0160 999" });
	changes(t, '{"name":"Ida Berg"}', { name: "Ida Berg" });
	changes(t, '{"about":"I like rain"}', { about: "I like rain" });
});

test("null clears it, and the rest stays", (t) => {
	changes(t, '{"phone":null}', { phone: null });
	changes(t, '{"about":null}', { about: null });
});

test("an empty text is a text", (t) => {
	changes(t, '{"about":""}', { about: "" });
	changes(t, '{"name":""}', { name: "" });
	changes(t, '{"phone":""}', { phone: "" });
	changes(t, '{"about":" x "}', { about: " x " });
});

test("all three in one request", (t) => {
	changes(t, '{"about":null,"phone":"0160 999"}', { about: null, phone: "0160 999" });
	changes(t, '{"name":"Ida Berg","phone":null,"about":""}', { name: "Ida Berg", phone: null, about: "" });
});

test("a request that asks for nothing changes nothing", (t) => {
	changes(t, "{}", {});
});

test("the answer is what is stored, also when the database keeps something else than was sent", (t) => {
	const { db, row } = club(t);
	// The app cut the text in the middle of an emoji, and a database cannot store half of one.
	const answer = updateMember(db, 7, '{"about":"snow \\ud83c"}');
	assert.equal(answer.about, row(7).about);
});

test("a request that cannot be right changes nothing at all", (t) => {
	const { db, row } = club(t);
	const accepted: string[] = [];
	for (const text of [
		'{"phone":"0160 999","name":null}',
		'{"about":null,"phone":160999}',
		'{"about":true}',
		'{"phone":"0160 999","name":7}',
		'{"about":"new","role":"admin"}',
		'{"phone":"0160 999","abuot":"new"}',
		'{"phone":"0160 999","role = \'admin\', about":"new"}',
		"[]",
		"null",
		'"about"',
		'{"about":',
	]) {
		try {
			updateMember(db, 7, text);
			accepted.push(text);
		} catch (err) {
			assert.ok(Error.isError(err), `${text} threw ${String(err)}`);
		}
		assert.deepEqual(row(7), { ...ida, role: "member" }, `Ida's row after ${text}`);
	}
	assert.ok(accepted.length === 0, `these were accepted:\n${accepted.join("\n")}`);
});
