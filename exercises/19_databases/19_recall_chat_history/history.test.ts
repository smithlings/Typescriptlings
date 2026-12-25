import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { findMessage, type Message, recentMessages, saveMessage } from "./history.ts";

function open(t: TestContext, messages: Message[]): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE messages (id INTEGER NOT NULL UNIQUE, channel TEXT NOT NULL, text TEXT NOT NULL)");
	for (const message of messages) saveMessage(db, message);
	return db;
}

test("a channel from the test week lists newest first", (t) => {
	const db = open(t, [
		{ id: "17", channel: "general", text: "hello" },
		{ id: "18", channel: "general", text: "hi" },
		{ id: "19", channel: "random", text: "off topic" },
	]);
	assert.deepEqual(
		recentMessages(db, "general", 10).map((m) => m.id),
		["18", "17"],
	);
});

const launch: Message[] = [
	{ id: "1290381234567890123", channel: "general", text: "we are live" },
	{ id: "1290381234567890124", channel: "general", text: "congrats" },
	{ id: "9007199254740993", channel: "general", text: "an old one" },
];

test("a channel with gateway ids lists every message with the id it was saved with", (t) => {
	const db = open(t, launch);
	let listed: Message[];
	try {
		listed = recentMessages(db, "general", 10);
	} catch (err) {
		assert.fail(`loading the history threw: ${String(err)}`);
	}
	assert.deepEqual(
		listed.map((m) => m.id),
		["1290381234567890124", "1290381234567890123", "9007199254740993"],
	);
});

test("the limit keeps only the newest messages", (t) => {
	const db = open(t, launch);
	assert.deepEqual(
		recentMessages(db, "general", 1).map((m) => m.text),
		["congrats"],
	);
});

test("jump to message finds each listed message by its id", (t) => {
	const db = open(t, launch);
	for (const message of launch) {
		let found: Message | undefined;
		try {
			found = findMessage(db, message.id);
		} catch (err) {
			assert.fail(`looking up ${message.id} threw: ${String(err)}`);
		}
		assert.deepEqual(found, message, `looking up ${message.id} did not return the message saved with that id`);
	}
	assert.equal(findMessage(db, "1290381234567890125"), undefined, "an id that was never saved found a message");
});
