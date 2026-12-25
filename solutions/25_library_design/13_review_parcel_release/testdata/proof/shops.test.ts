import assert from "node:assert/strict";
import { test } from "node:test";
import { Parcels, ParcelsError } from "../after/parcels.ts";
import { Parcels as Old, ParcelsError as OldError } from "../before/parcels.ts";

const parcel = { name: "Ida Berg", street: "Hauptstr. 1", city: "Graz", country: "AT", grams: 900 };
const url = "https://parcels.example/v1/";
const answers =
	(body: unknown, status = 200): typeof fetch =>
	async () =>
		Response.json(body, { status });

test("an address as text compiled before, and it still works at run time", async () => {
	const request = answers({ id: "p1", status: "moving" });
	const old = new Old({ url, key: "k", request });
	// @ts-expect-error A text is no URL.
	const now = new Parcels({ url, key: "k", request });
	assert.deepEqual(await now.track("p1"), await old.track("p1"));
});

test("a parcel without contents compiled before, and it still works at run time", async () => {
	const request = answers({ id: "p1", status: "waiting" });
	const old = new Old({ url, key: "k", request });
	const now = new Parcels({ url: new URL(url), key: "k", request });
	const before = await old.send(parcel);
	// @ts-expect-error contents is missing.
	assert.deepEqual(await now.send(parcel), before);
});

test("a shop that looks for not_found compiles with both and misses it now", async () => {
	const request = answers(null, 404);
	const page = (err: unknown): string =>
		(err instanceof ParcelsError || err instanceof OldError) && err.code === "not_found" ? "no such parcel" : "out of order";
	const old = new Old({ url, key: "k", request });
	const now = new Parcels({ url: new URL(url), key: "k", request });
	assert.equal(await old.track("p1").then(String, page), "no such parcel");
	assert.equal(await now.track("p1").then(String, page), "out of order");
});

test("find takes the arrays it took and readonly ones too", async () => {
	const request = answers([]);
	const old = new Old({ url, key: "k", request });
	const now = new Parcels({ url: new URL(url), key: "k", request });
	const mine: string[] = ["p1"];
	const fixed: readonly string[] = ["p1"];
	assert.deepEqual(await now.find(mine), []);
	assert.deepEqual(await now.find(fixed), []);
	// @ts-expect-error The old version might have changed it.
	assert.deepEqual(await old.find(fixed), []);
});

test("a shop that handles undefined days still compiles", async () => {
	const now = new Parcels({ url: new URL(url), key: "k", request: answers({ days: 3 }) });
	const days: number | undefined = await now.days("AT");
	assert.equal(days === undefined ? "soon" : `${days} days`, "3 days");
});

test("a shop that does not know deliveredAt goes on as before", async () => {
	const request = answers({ id: "p1", status: "delivered", deliveredAt: "2026-05-04" });
	const now = new Parcels({ url: new URL(url), key: "k", request });
	const { id, status }: { id: string; status: string } = await now.track("p1");
	assert.deepEqual([id, status], ["p1", "delivered"]);
});
