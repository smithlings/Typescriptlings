import assert from "node:assert/strict";
import { test } from "node:test";
import { Parcels, ParcelsError } from "./parcels.ts";

const parcel = { name: "Ida Berg", street: "Hauptstr. 1", city: "Graz", country: "AT", grams: 900, contents: "books" };

function client(answer: () => Response) {
	const calls: { url: string; body: unknown }[] = [];
	const request: typeof fetch = async (url, init) => {
		calls.push({ url: String(url), body: init?.body });
		return answer();
	};
	return { calls, parcels: new Parcels({ url: new URL("https://parcels.example/v1/"), key: "k", request }) };
}

test("track gives one parcel", async () => {
	const { calls, parcels } = client(() => Response.json({ id: "p/1", status: "moving" }));
	assert.deepEqual(await parcels.track("p/1"), { id: "p/1", status: "moving" });
	assert.equal(calls[0]?.url, "https://parcels.example/v1/parcels/p%2F1");
});

test("a parcel that nobody knows is an error with a code", async () => {
	const { parcels } = client(() => new Response(null, { status: 404 }));
	await assert.rejects(parcels.track("p1"), (err) => err instanceof ParcelsError && err.code === "unknown_id");
});

test("send sends the parcel", async () => {
	const { calls, parcels } = client(() => Response.json({ id: "p2", status: "waiting" }));
	await parcels.send(parcel);
	assert.deepEqual(JSON.parse(String(calls[0]?.body)), parcel);
});

test("a delivered parcel says when", async () => {
	const { parcels } = client(() => Response.json({ id: "p1", status: "delivered", deliveredAt: "2026-05-04" }));
	assert.equal((await parcels.track("p1")).deliveredAt, "2026-05-04");
});

test("find asks for all ids at once", async () => {
	const { calls, parcels } = client(() => Response.json([]));
	assert.deepEqual(await parcels.find(["p1", "p2"]), []);
	assert.equal(calls[0]?.url, "https://parcels.example/v1/parcels?ids=p1%2Cp2");
});

test("days gives the number of days", async () => {
	const { parcels } = client(() => Response.json({ days: 3 }));
	assert.equal(await parcels.days("AT"), 3);
});
