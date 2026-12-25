import assert from "node:assert/strict";
import { test } from "node:test";
import { label, load, openDesk } from "./desk.ts";
import { printLabels } from "./labels.ts";
import { answer } from "./routes.ts";
import type { Booking, Store } from "./store.ts";

const saved: Booking[] = [];
const store: Store = {
	find: async (id) => saved.find((booking) => booking.id === id),
	save: async (booking) => {
		saved.push(booking);
	},
};

test("a booking is saved and confirmed", async () => {
	openDesk(store);
	const reply = await answer("/book", JSON.stringify({ id: "7", guest: "Okafor", pitch: "B4" }));
	assert.deepEqual(reply, { status: 200, text: "Booked: Okafor, pitch B4" });
	assert.equal((await load(store, "7"))?.guest, "Okafor");
});

test("a guest without a wish gets any pitch", () => {
	assert.equal(label({ id: "8", guest: "Lindt", pitch: null }), "Lindt, any pitch");
});

test("every booking gets a label", async () => {
	const labels: string[] = [];
	const printed = await printLabels({ print: async (text) => void labels.push(text) }, saved);
	assert.deepEqual([printed, labels], [1, ["Okafor, pitch B4"]]);
});
