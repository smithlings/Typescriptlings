import assert from "node:assert/strict";
import { test } from "node:test";
import { Board, createApp } from "./board.ts";

const site = "https://choir.example";

/** The app with Ada signed in. */
function choir() {
	const board = new Board();
	const mails: string[] = [];
	const mailAll = async (subject: string): Promise<void> => {
		mails.push(subject);
	};
	const app = createApp({ board, nameOf: () => "Ada", mailAll });
	const write = async (text: string): Promise<Response> =>
		app.request(`${site}/board`, { method: "POST", headers: { origin: site }, body: new URLSearchParams({ text }) });
	const read = async (): Promise<string> => (await app.request(`${site}/board`)).text();
	return { mails, write, read };
}

test("a script in a notice is shown as text", async () => {
	const { write, read } = choir();
	await write("<script>alert(1)</script>");
	assert.match(await read(), /&lt;script&gt;/);
});

test("an empty notice is refused", async () => {
	assert.equal((await choir().write("  ")).status, 422);
});

test("the newest notice is at the top", async () => {
	const { write, read } = choir();
	await write("first");
	await write("second");
	assert.match(await read(), /second.*first/s);
});

test("a web address becomes a link", async () => {
	const { write, read } = choir();
	await write("Notes: https://example.org/a?b=1&c=2");
	assert.match(await read(), /<a href="https:\/\/example\.org\/a\?b=1&amp;c=2">/);
});

test("a new notice is mailed, and the browser goes back to the board", async () => {
	const { mails, write } = choir();
	const response = await write("No rehearsal on Monday");
	assert.equal(response.status, 303);
	assert.deepEqual(mails, ["Ada wrote on the board"]);
});

test("a notice that is too long comes back in the form", async () => {
	const response = await choir().write("la ".repeat(1000));
	assert.equal(response.status, 422);
	assert.match(await response.text(), /la la la/);
});
