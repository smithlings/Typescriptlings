import assert from "node:assert/strict";
import { test } from "node:test";
import { loadDashboard } from "./dashboard.ts";

function deferred<T>() {
	let resolve!: (value: T) => void;
	let reject!: (reason: unknown) => void;
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

/** Runs fn and collects every rejection Node reports as unhandled meanwhile. */
async function collectUnhandled(fn: () => Promise<void>): Promise<unknown[]> {
	const seen: unknown[] = [];
	const onUnhandled = (reason: unknown) => seen.push(reason);
	process.on("unhandledRejection", onUnhandled);
	try {
		await fn();
		await new Promise((resolve) => setImmediate(resolve));
	} finally {
		process.off("unhandledRejection", onUnhandled);
	}
	return seen;
}

test("both requests succeed", async () => {
	const got = await loadDashboard(
		async () => "ada",
		async () => ["in_1", "in_2"],
	);
	assert.deepEqual(got, { user: "ada", invoices: ["in_1", "in_2"] });
});

test("invoices fail while the user is still loading", async () => {
	const user = deferred<string>();
	const outage = new Error("invoices service: 503");
	const unhandled = await collectUnhandled(async () => {
		const pending = loadDashboard(
			() => user.promise,
			() => Promise.reject(outage),
		);
		const outcome = pending.then(
			() => "resolved",
			(err: unknown) => err,
		);
		// The user request is slow: give Node a full turn before it answers.
		await new Promise((resolve) => setImmediate(resolve));
		user.resolve("ada");
		assert.equal(await outcome, outage, "loadDashboard should reject with the invoices error");
	});
	assert.deepEqual(
		unhandled,
		[],
		"the invoices rejection was reported as unhandled. Nothing was listening to it while the code waited for the user; a handler attached later does not count. In production Node exits here.",
	);
});

test("the user request fails first", async () => {
	const invoices = deferred<string[]>();
	const unhandled = await collectUnhandled(async () => {
		const missing = new Error("user not found");
		await assert.rejects(
			loadDashboard(
				() => Promise.reject(missing),
				() => invoices.promise,
			),
			missing,
		);
		invoices.reject(new Error("invoices service: 503"));
	});
	assert.deepEqual(
		unhandled,
		[],
		"the invoices request failed after loadDashboard had already given up on it, and nothing handled that rejection",
	);
});
