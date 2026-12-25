import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { filmPage } from "./code.ts";

test("both numbers are on the page", async () => {
	const api = { freeSeats: async () => 12, title: async () => "Metropolis" };
	assert.equal(await filmPage(api, "m1"), "Metropolis: 12 seats left");
});

/** Runs filmPage in its own process, with a caller that catches the error. */
function website(film: string): { status: number | null; stderr: string } {
	const script = `
		const { filmPage } = await import(${JSON.stringify(new URL("./code.ts", import.meta.url).href)});
		const answer = async (value) => { if (${JSON.stringify(film)} === "down") throw new Error("server is down"); return value; };
		await filmPage({ freeSeats: () => answer(12), title: () => answer("Metropolis") }, "x").catch(() => "please try again");
		await new Promise(setImmediate);
	`;
	const { status, stderr } = spawnSync(process.execPath, ["--input-type=module", "-e", script], { encoding: "utf8" });
	return { status, stderr };
}

test("the caller catches the error, and the process ends anyway", () => {
	const { status, stderr } = website("down");
	assert.equal(status, 1);
	assert.match(stderr, /server is down/);
});

test("nothing happens while the server is up", () => {
	assert.equal(website("up").status, 0);
});
