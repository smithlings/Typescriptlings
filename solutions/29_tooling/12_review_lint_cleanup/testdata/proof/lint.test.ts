import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import * as after from "../after/desk.ts";
import { printLabels } from "../after/labels.ts";
import * as routesAfter from "../after/routes.ts";
import type { Booking, Store } from "../after/store.ts";
import * as before from "../before/desk.ts";
import * as routesBefore from "../before/routes.ts";

const old: Booking = { id: "1", guest: "Lindt" };

test("a booking from before 2024 has no pitch, and the label says undefined", () => {
	assert.equal(before.label(old), "Lindt, any pitch");
	assert.equal(after.label(old), "Lindt, pitch undefined");
});

const taken: Store = {
	find: async () => undefined,
	save: async () => {
		throw new Error("pitch B4 is taken");
	},
};

test("a guest whose pitch is taken reads that before the change, and the error escapes after it", async () => {
	const body = JSON.stringify({ id: "2", guest: "Okafor", pitch: "B4" });
	before.openDesk(taken);
	after.openDesk(taken);
	assert.equal((await routesBefore.answer("/book", body)).status, 409);
	await assert.rejects(routesAfter.answer("/book", body), /B4 is taken/);
});

test("the page for invoices is gone when only the desk is loaded", () => {
	for (const [version, status] of [
		["before", 200],
		["after", 404],
	] as const) {
		const file = (name: string): string => JSON.stringify(pathToFileURL(join(import.meta.dirname, "..", version, name)).href);
		const code = `await import(${file("desk.ts")}); await import(${file("labels.ts")});
			const { answer } = await import(${file("routes.ts")}); console.log((await answer("/invoice", "7")).status);`;
		const run = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8" });
		assert.equal(run.stdout.trim(), String(status), run.stderr);
	}
});

test("load gives the same booking and the same error without its await", async () => {
	const broken: Store = {
		find: async () => {
			throw new Error("the store is down");
		},
		save: async () => {},
	};
	for (const { load } of [before, after]) {
		assert.equal(await load({ ...broken, find: async () => old }, "1"), old);
		await assert.rejects(load(broken, "1"), /store is down/);
	}
});

test("the printer gets one label at a time, and would reject two", async () => {
	let busy = false;
	const print = async (): Promise<void> => {
		if (busy) throw new Error("busy");
		busy = true;
		await new Promise((resolve) => setTimeout(resolve, 2));
		busy = false;
	};
	assert.equal(await printLabels({ print }, [old, old, old]), 3);
	await assert.rejects(Promise.all([print(), print()]), /busy/);
});
