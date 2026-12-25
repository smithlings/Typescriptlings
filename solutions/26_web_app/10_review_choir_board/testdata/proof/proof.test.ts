import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { Board, createApp } from "../after/board.ts";
import { Board as OldBoard, createApp as createOld } from "../before/board.ts";

const site = "https://choir.example";
const nameOf = (): string => "Mallory";

function choir() {
	const app = createApp({ board: new Board(), nameOf, mailAll: async () => {} });
	const write = async (text: string): Promise<Response> =>
		app.request(`${site}/board`, { method: "POST", headers: { origin: site }, body: new URLSearchParams({ text }) });
	const read = async (): Promise<string> => (await app.request(`${site}/board`)).text();
	return { write, read };
}

test("a javascript: address becomes a link that runs code", async () => {
	const { write, read } = choir();
	await write("Seating: javascript:alert(document.cookie)");
	const board = await read();
	assert.ok(board.includes('<a href="javascript:alert(document.cookie)">'), board);
	assert.ok(board.includes('<a href="Seating:">Seating:</a>'), "a word with a colon parses as well");
	assert.deepEqual(["https://a.example", "javascript:x", "Seating:", "10:30", "hello"].map((word) => URL.canParse(word)), [true, true, true, false, false]);
});

test("quotes cannot break out of the href", async () => {
	const { write, read } = choir();
	await write('https://a.example/"onclick="alert(1)');
	assert.ok((await read()).includes("https://a.example/&quot;onclick=&quot;alert(1)"));
});

test("every other visit shows the oldest notice first", async () => {
	const { write, read } = choir();
	await write("first");
	await write("second");
	const newestFirst = async (): Promise<boolean> => /second.*first/s.test(await read());
	assert.deepEqual([await newestFirst(), await newestFirst(), await newestFirst()], [true, false, true]);
});

test("a mail that fails ends the process, after the answer has gone out", () => {
	const run = spawnSync(process.execPath, [join(import.meta.dirname, "mail_down.ts")], { encoding: "utf8" });
	assert.equal(run.status, 1);
	assert.match(run.stdout, /answered 303/);
	assert.doesNotMatch(run.stdout, /still running/);
	assert.match(run.stderr, /the mail server is down/);
});

test("the redirect ends in a page that can be loaded again", async () => {
	const { write, read } = choir();
	const response = await write("hello");
	assert.deepEqual([response.status, response.headers.get("location")], [303, "/board"]);
	await read();
	assert.equal((await read()).split("<li>").length - 1, 1);
	const old = createOld({ board: new OldBoard(), nameOf });
	const body = new URLSearchParams({ text: "hello" });
	assert.equal((await old.request(`${site}/board`, { method: "POST", headers: { origin: site }, body })).status, 200);
});

test("the limit counts an emoji as two or more, and nothing is cut", async () => {
	const { write, read } = choir();
	assert.equal((await write("🎵".repeat(1001))).status, 422);
	await write("🎵".repeat(1000));
	assert.ok((await read()).includes("🎵".repeat(1000)));
});
