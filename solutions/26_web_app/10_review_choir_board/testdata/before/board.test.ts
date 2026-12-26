import assert from "node:assert/strict";
import { test } from "node:test";
import { Board, createApp } from "./board.ts";

const site = "https://choir.example";

/** The app with Ada signed in. */
function choir() {
	const board = new Board();
	const app = createApp({ board, nameOf: () => "Ada" });
	const write = async (text: string): Promise<Response> =>
		app.request(`${site}/board`, { method: "POST", headers: { origin: site }, body: new URLSearchParams({ text }) });
	const read = async (): Promise<string> => (await app.request(`${site}/board`)).text();
	return { write, read };
}

test("a script in a notice is shown as text", async () => {
	const { write, read } = choir();
	await write("<script>alert(1)</script>");
	assert.match(await read(), /&lt;script&gt;/);
});

test("an empty notice is refused", async () => {
	assert.equal((await choir().write("  ")).status, 422);
});
