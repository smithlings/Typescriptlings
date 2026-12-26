import assert from "node:assert/strict";
import { test } from "node:test";
import { SearchBox, type Seed, type View } from "./search.ts";

interface Request {
	text: string;
	signal: AbortSignal;
	answer: (seeds: Seed[]) => void;
	fail: (error: Error) => void;
}

/** Lets everything happen that needs no answer from outside. */
const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/**
 * The page and the server. The test opens every answer by hand. With `late`, the
 * answers have left the server already, so aborting a signal stops none of them.
 */
function shop({ late = false } = {}) {
	const requests: Request[] = [];
	const page: string[] = [];
	const ask = (text: string, signal: AbortSignal): Promise<Seed[]> => {
		const { promise, resolve, reject } = Promise.withResolvers<Seed[]>();
		requests.push({ text, signal, answer: resolve, fail: reject });
		if (!late) signal.addEventListener("abort", () => reject(signal.reason), { once: true });
		return promise;
	};
	const show = (view: View): void => {
		if (view.state === "empty") page.push("empty");
		else if (view.state === "failed") page.push(`${view.text} failed: ${Error.isError(view.error) ? view.error.message : "?"}`);
		else page.push(`${view.text}: ${view.seeds.map((s) => `${s.packets} ${s.name}`).join(", ")}`);
	};
	/** The request number n, counted from 1. */
	const request = (n: number): Request => requests[n - 1] ?? assert.fail(`there is no request number ${n}, only ${requests.length}`);
	return { box: new SearchBox(ask, show), page, request, asked: () => requests.map((r) => r.text) };
}

const kale = (packets: number): Seed[] => [{ name: "kale", packets }];
const leek: Seed[] = [{ name: "leek", packets: 2 }];

test("the answer to a text is shown", async () => {
	const { box, page, request, asked } = shop();
	box.type("k");
	assert.deepEqual(asked(), ["k"], "the text is asked for at once");
	request(1).answer(kale(8));
	await settle();
	assert.deepEqual(page, ["k: 8 kale"]);
});

test("every text is asked for at once, whatever is still on its way", async () => {
	const { box, asked } = shop({ late: true });
	for (const text of ["l", "le", "lee"]) box.type(text);
	assert.deepEqual(asked(), ["l", "le", "lee"]);
	box.close();
});

test("a slow answer to an old text does not replace the new one", async () => {
	const { box, page, request } = shop({ late: true });
	box.type("k");
	box.type("le");
	request(2).answer(leek);
	await settle();
	assert.deepEqual(page, ["le: 2 leek"]);
	request(1).answer(kale(8));
	await settle();
	assert.equal(page.at(-1), "le: 2 leek", "the box says le, and the page shows something else");
});

test("a slow answer does not come back when the same text is typed again", async () => {
	const { box, page, request } = shop({ late: true });
	for (const text of ["k", "ka", "k"]) box.type(text);
	request(3).answer(kale(0));
	await settle();
	assert.deepEqual(page, ["k: 0 kale"]);
	request(1).answer(kale(8));
	await settle();
	assert.equal(page.at(-1), "k: 0 kale", "the last packets are sold, and an older answer offers eight of them");
});

test("the last request failed, and the page says so", async () => {
	const { box, page, request } = shop({ late: true });
	box.type("k");
	box.type("ka");
	request(2).fail(new Error("503"));
	await settle();
	assert.deepEqual(page, ["ka failed: 503"]);
	request(1).answer(kale(8));
	await settle();
	assert.equal(page.at(-1), "ka failed: 503", "an older answer took the place of the failure");
	box.type("kal");
	request(3).answer(kale(8));
	await settle();
	assert.equal(page.at(-1), "kal: 8 kale", "after a failure the box still works");
});

test("an old answer that comes first is not shown for a moment either", async () => {
	const { box, page, request } = shop({ late: true });
	box.type("k");
	box.type("le");
	request(1).answer(kale(8));
	await settle();
	assert.deepEqual(page, [], "the box says le, and the answer for le is still on its way");
	request(2).answer(leek);
	await settle();
	assert.deepEqual(page, ["le: 2 leek"]);
});

test("a server that takes too long is a failure like any other", async () => {
	for (const name of ["TimeoutError", "AbortError"]) {
		const { box, page, request } = shop();
		box.type("k");
		request(1).fail(new DOMException("no answer in time", name));
		await settle();
		assert.deepEqual(page, ["k failed: no answer in time"], `the box did not stop this request, and it ended with a ${name}`);
	}
});

test("Enter asks for the same text again", async () => {
	const { box, page, request, asked } = shop({ late: true });
	box.type("k");
	request(1).fail(new Error("503"));
	await settle();
	box.type("k");
	box.type("k");
	assert.deepEqual(asked(), ["k", "k", "k"]);
	request(3).answer(kale(8));
	request(2).answer(kale(9));
	await settle();
	assert.deepEqual(page, ["k failed: 503", "k: 8 kale"]);
});

test("two boxes on one page do not disturb each other", async () => {
	const [seeds, bulbs] = [shop(), shop()];
	seeds.box.type("k");
	bulbs.box.type("le");
	seeds.request(1).answer(kale(8));
	bulbs.request(1).answer(leek);
	await settle();
	assert.deepEqual([seeds.page, bulbs.page], [["k: 8 kale"], ["le: 2 leek"]]);
	seeds.box.type("ka");
	bulbs.box.close();
	seeds.request(2).answer(kale(8));
	await settle();
	assert.equal(seeds.page.at(-1), "ka: 8 kale", "the other box was closed");
});

test("the failure of an earlier request is not shown", async () => {
	const { box, page, request } = shop({ late: true });
	box.type("k");
	box.type("le");
	request(1).fail(new Error("503"));
	await settle();
	assert.deepEqual(page, [], "the answer for le is still on its way");
	request(2).answer(leek);
	await settle();
	assert.deepEqual(page, ["le: 2 leek"]);
});

test("an empty box asks nothing, and no late answer fills the page again", async () => {
	const { box, page, request, asked } = shop({ late: true });
	box.type("k");
	box.type("");
	assert.deepEqual(page, ["empty"]);
	request(1).answer(kale(8));
	await settle();
	assert.deepEqual(page, ["empty"], "the box is empty, and the page shows seeds");
	assert.deepEqual(asked(), ["k"]);
	box.type("k");
	box.type("");
	request(2).fail(new Error("503"));
	await settle();
	assert.deepEqual(page, ["empty", "empty"], "nor does a late failure");
});

test("a request that nobody needs any more is told to stop", async () => {
	const { box, page, request } = shop();
	const stopped = (): boolean[] => [1, 2, 3].map((n) => request(n).signal.aborted);
	for (const text of ["k", "ka", "k"]) box.type(text);
	assert.deepEqual(stopped(), [true, true, false], "which of the requests for k, ka and k were told to stop");
	await settle();
	assert.deepEqual(page, [], "stopping an old request is no failure, and the last one has no answer yet");
	request(3).answer(kale(8));
	await settle();
	assert.deepEqual(page, ["k: 8 kale"]);
	box.type("l");
	box.type("");
	assert.equal(request(4).signal.aborted, true, "the box is empty, and the request for l goes on");
});

test("after close nothing is asked and nothing is shown", async () => {
	for (const end of ["answer", "fail"] as const) {
		const { box, page, request, asked } = shop({ late: true });
		box.type("k");
		box.close();
		assert.equal(request(1).signal.aborted, true, "the page is gone, and its request goes on");
		if (end === "answer") request(1).answer(kale(8));
		else request(1).fail(new Error("503"));
		box.type("ka");
		box.type("");
		await settle();
		assert.deepEqual(page, [], "the customer has left the page");
		assert.deepEqual(asked(), ["k"]);
	}
});
