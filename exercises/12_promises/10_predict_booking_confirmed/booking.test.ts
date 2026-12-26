import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate as turn } from "node:timers/promises";
import { confirmBooking } from "./booking.ts";

type Company = "ferry" | "bank" | "sms";

/** Three companies. Each one answers after a number of turns, and `quiet` waits until all have answered. */
function harbour({ full = false, refused = false, turns = {} as Partial<Record<Company, number>> } = {}) {
	const state = { held: new Set<string>(), charged: 0, texts: [] as string[] };
	const answer = async (company: Company) => {
		for (let i = 0; i < (turns[company] ?? 1); i++) await turn();
	};
	const booked = confirmBooking(
		{
			ferry: {
				reserve: async () => {
					await answer("ferry");
					if (full) throw new Error("the ferry is full");
					state.held.add("A12");
					return "A12";
				},
				release: async (place) => {
					await answer("ferry");
					state.held.delete(place);
				},
			},
			bank: {
				charge: async (_card, cents) => {
					await answer("bank");
					if (refused) throw new Error("the card is refused");
					state.charged += cents;
				},
			},
			sms: {
				send: async (phone, text) => {
					await answer("sms");
					state.texts.push(`${phone}: ${text}`);
				},
			},
		},
		{ trip: "Friday 10:15", phone: "555 0101", card: "4000", cents: 4900 },
	).then(
		(place) => `place ${place}`,
		(error: Error) => error.message,
	);
	const quiet = async () => {
		for (let i = 0; i < 40; i++) await turn();
		return { held: [...state.held], charged: state.charged, texts: state.texts };
	};
	return { booked, quiet };
}

const nothing = { held: [], charged: 0, texts: [] };

test("a refused card: a second later it is as if Mrs Lund had never booked", async () => {
	const { booked, quiet } = harbour({ refused: true, turns: { bank: 0 } });
	assert.equal(await booked, "the card is refused");
	assert.deepEqual(await quiet(), nothing);
});

test("a full ferry: no money is taken, and nobody reads that they are booked", async () => {
	const { booked, quiet } = harbour({ full: true });
	assert.equal(await booked, "the ferry is full");
	assert.deepEqual(await quiet(), nothing);
});

test("a good booking has a place, a payment and one SMS", async () => {
	const { booked, quiet } = harbour();
	assert.equal(await booked, "place A12");
	assert.deepEqual(await quiet(), { held: ["A12"], charged: 4900, texts: ["555 0101: You are booked: Friday 10:15"] });
});

test("it does not matter which company is slow", async () => {
	for (const slow of ["ferry", "bank", "sms"] as const) {
		for (const failure of [{ full: true }, { refused: true }]) {
			const { booked, quiet } = harbour({ ...failure, turns: { [slow]: 5 } });
			await booked;
			assert.deepEqual(await quiet(), nothing, `${Object.keys(failure)}, and the slow one is: ${slow}`);
		}
	}
});
