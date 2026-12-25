import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { type TestContext, test } from "node:test";
import { setTimeout as sleep, setImmediate as turn } from "node:timers/promises";
import { Code, ConnectError, createClient } from "@connectrpc/connect";
import { serve } from "../_kit/grpc.ts";
import { type Mast, waitForCalm, windRoutes } from "./wind.ts";
import { WindService } from "./wind_pb.ts";

/** A running server with one mast, "north". Every other name is a mistake in the server. */
async function launchSite(t: TestContext) {
	const mast: Mast = new EventEmitter();
	const server = await serve(
		windRoutes((name) => {
			if (name !== "north") throw new Error(`no mast ${name}`);
			return mast;
		}),
	);
	t.after(async () => {
		mast.emit("off"); // ends every loop that still listens
		await server.stop();
	});
	/** Waits until so many clients listen for gusts, for three seconds at most. For 0, nobody may listen for "off" either. */
	const listeners = async (want: number): Promise<number> => {
		const count = () => mast.listenerCount("gust") + (want === 0 ? mast.listenerCount("off") : 0);
		const end = performance.now() + 3000;
		while (count() !== want && performance.now() < end) await turn();
		return count();
	};
	return { transport: server.transport, mast, listeners };
}

/** What came of it, as text. Stops waiting after three seconds. */
async function outcome(work: Promise<unknown>): Promise<string> {
	const settled = work.then(
		(value) => `gave ${value}`,
		(err: unknown) => `rejected with ${String(err)}`,
	);
	return Promise.race([settled, sleep(3000, "was still waiting", { ref: false })]);
}

const never = (): AbortSignal => new AbortController().signal;

test("a pilot who leaves on a still day is not listened for any more", async (t) => {
	const { transport, listeners } = await launchSite(t);
	const page = new AbortController();
	const gusts = createClient(WindService, transport).watch({ mast: "north" }, { signal: page.signal });
	const reading = outcome(gusts[Symbol.asyncIterator]().next());
	assert.equal(await listeners(1), 1, "a pilot watches, and the server does not listen to the mast");
	page.abort(new Error("the page was closed"));
	assert.match(await reading, /^rejected/);
	assert.equal(await listeners(0), 0, "the pilot has left, there is no wind, and 3 seconds later the server still listens to the mast");
});

test("the server hears that a pilot has left, and does not look for it from time to time", async (t) => {
	const { transport, listeners } = await launchSite(t);
	t.mock.timers.enable({ apis: ["setTimeout", "setInterval"] }); // from here on no timer of the server runs
	const page = new AbortController();
	const gusts = createClient(WindService, transport).watch({ mast: "north" }, { signal: page.signal });
	const reading = gusts[Symbol.asyncIterator]()
		.next()
		.catch(() => undefined);
	const before = await listeners(1);
	page.abort(new Error("the page was closed"));
	await reading;
	const after = await listeners(0);
	t.mock.timers.reset(); // the server needs them to stop
	assert.equal(before, 1, "a pilot watches, and the server does not listen to the mast");
	assert.equal(after, 0, "the pilot has left while all timers stood still, and the server still listens to the mast");
});

test("each gust arrives at once, and the stream ends with the mast", async (t) => {
	const { transport, mast, listeners } = await launchSite(t);
	const gusts = createClient(WindService, transport).watch({ mast: "north" })[Symbol.asyncIterator]();
	let next = gusts.next();
	await listeners(1);
	for (const kmh of [31, 0, 18]) {
		mast.emit("gust", kmh);
		assert.equal(await outcome(next.then(({ value }) => value?.kmh)), `gave ${kmh}`, `the mast measured ${kmh} km/h`);
		next = gusts.next();
	}
	mast.emit("off");
	assert.equal(await outcome(next.then(({ done }) => (done ? "the end" : "one more gust"))), "gave the end", "the mast was switched off");
});

test("a pilot waits for the first calm gust, and then the stream is over", async (t) => {
	const { transport, mast, listeners } = await launchSite(t);
	const calm = outcome(waitForCalm(transport, "north", 20, never()));
	await listeners(1);
	for (const kmh of [34, 21, 20, 8]) mast.emit("gust", kmh);
	assert.equal(await calm, "gave 20", "the pilot starts at 20 km/h or less, and the gusts were 34, 21, 20 and 8");
	assert.equal(await listeners(0), 0, "the pilot has the answer, and 3 seconds later the server still listens to the mast");
});

test("no wind at all is calm", async (t) => {
	const { transport, mast, listeners } = await launchSite(t);
	const calm = outcome(waitForCalm(transport, "north", 20, never()));
	await listeners(1);
	mast.emit("gust", 0);
	assert.equal(await calm, "gave 0");
});

test("a mast that is switched off has no calm gust", async (t) => {
	const { transport, mast, listeners } = await launchSite(t);
	const calm = outcome(waitForCalm(transport, "north", 20, never()));
	await listeners(1);
	mast.emit("gust", 34);
	mast.emit("off");
	assert.equal(await calm, "gave undefined");
});

test("a pilot who stops waiting gets an error, and the stream is over", async (t) => {
	const { transport, listeners } = await launchSite(t);
	const page = new AbortController();
	const calm = outcome(waitForCalm(transport, "north", 20, page.signal));
	await listeners(1);
	page.abort(new Error("the page was closed"));
	const got = await calm;
	assert.match(got, /^rejected/, `the signal of waitForCalm has aborted, and waitForCalm ${got}`);
	assert.equal(await listeners(0), 0, "the signal of waitForCalm has aborted, and 3 seconds later the server still listens to the mast");
});

test("one pilot leaves, and the other one still gets the wind", async (t) => {
	const { transport, mast, listeners } = await launchSite(t);
	const page = new AbortController();
	const ada = outcome(waitForCalm(transport, "north", 20, page.signal));
	const grace = outcome(waitForCalm(transport, "north", 20, never()));
	assert.equal(await listeners(2), 2);
	page.abort(new Error("the page was closed"));
	await ada;
	assert.equal(await listeners(1), 1, "one of two pilots has left");
	mast.emit("gust", 12);
	assert.equal(await grace, "gave 12");
});

test("a call that fails is an error, and not a day without calm", async (t) => {
	const { transport } = await launchSite(t);
	const err = await waitForCalm(transport, "south", 20, never()).then(
		(value) => assert.fail(`the server has a mistake in it, and waitForCalm gave ${value}`),
		(err: unknown) => ConnectError.from(err),
	);
	assert.equal(Code[err.code], "Internal");
});
