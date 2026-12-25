import assert from "node:assert/strict";
import { test } from "node:test";
import { parseTracking } from "./tracking.ts";

const answer = {
	tracking_no: 80012,
	status: "OUT_FOR_DELIVERY",
	eta: "2026-03-04T10:00:00Z",
	weight_g: "1250",
	recipient: { name: "Ines Moreau", phone: null },
	events: [
		{ at: "2026-03-02T18:20:00Z", place: "Lyon" },
		{ at: "2026-03-03T05:05:00Z", place: "Basel" },
	],
};

test("the shop reads the number, the weight and the status in its own words", () => {
	const { id, weightGrams, status } = parseTracking(answer);
	assert.deepEqual({ id, weightGrams, status }, { id: "80012", weightGrams: 1250, status: "out for delivery" });
});

test("the whole answer of CARRIER.md becomes a Tracking", () => {
	assert.deepEqual(parseTracking(answer), {
		id: "80012",
		status: "out for delivery",
		expectedAt: new Date("2026-03-04T10:00:00Z"),
		weightGrams: 1250,
		recipient: { name: "Ines Moreau", phone: undefined },
		events: [
			{ at: new Date("2026-03-02T18:20:00Z"), place: "Lyon" },
			{ at: new Date("2026-03-03T05:05:00Z"), place: "Basel" },
		],
	});
});

test("a new parcel without scans, phone or delivery time is a Tracking too", () => {
	const fresh = { tracking_no: 7, status: "IN_TRANSIT", eta: null, weight_g: "90", recipient: { name: "Olu Adeyemi" }, events: [] };
	assert.deepEqual(parseTracking(fresh), {
		id: "7",
		status: "in transit",
		expectedAt: undefined,
		weightGrams: 90,
		recipient: { name: "Olu Adeyemi", phone: undefined },
		events: [],
	});
	const { recipient } = parseTracking({ ...fresh, recipient: { name: "Olu Adeyemi", phone: "+41 61 555 01 00" } });
	assert.equal(recipient.phone, "+41 61 555 01 00");
});

test("a status that the shop does not know yet is no error", () => {
	assert.equal(parseTracking({ ...answer, status: "DELIVERED" }).status, "delivered");
	for (const status of ["HELD_AT_CUSTOMS", "toString"]) {
		assert.equal(parseTracking({ ...answer, status }).status, "other", `status ${status}`);
	}
});

/** What parseTracking makes of an answer: the message of its error, or the result as text. */
function outcome(value: unknown): { refused: boolean; said: string } {
	try {
		return { refused: false, said: JSON.stringify(parseTracking(value)) };
	} catch (err) {
		return { refused: true, said: Error.isError(err) ? err.message : String(err) };
	}
}

const PLACES = ["tracking_no", "status", "eta", "weight_g", "recipient.name", "recipient.phone", "events"];

function assertRefused(cases: readonly (readonly [place: string, value: unknown])[], what = "is wrong"): void {
	const problems = cases.flatMap(([place, value]) => {
		const { refused, said } = outcome(value);
		const others = PLACES.filter((other) => !place.startsWith(other) && !other.startsWith(place));
		const named = others.filter((other) => new RegExp(`(?<![\\w.])${other}\\b`).test(said));
		if (refused && said.includes(place) && named.length === 0) return [];
		const verdict = !refused
			? "it was accepted as"
			: said.includes(place)
				? `the error also names ${named.join(", ")}`
				: "the error only said";
		return [`${place} ${what} in ${JSON.stringify(value)}\n  ${verdict}: ${said}`];
	});
	assert.ok(problems.length === 0, `${problems.length} of ${cases.length} wrong answers. The first:\n${problems[0]}`);
}

const without = (name: keyof typeof answer) => Object.fromEntries(Object.entries(answer).filter(([key]) => key !== name));

test("a wrong number, weight or name is refused, and the error says where it is", () => {
	assertRefused([
		["weight_g", { ...answer, weight_g: "" }],
		["weight_g", { ...answer, weight_g: "1250 g" }],
		["weight_g", { ...answer, weight_g: null }],
		["weight_g", { ...answer, weight_g: 1250 }],
		["weight_g", { ...answer, weight_g: " " }],
		["weight_g", { ...answer, weight_g: "-5" }],
		["weight_g", { ...answer, weight_g: "+5" }],
		["weight_g", { ...answer, weight_g: "1e3" }],
		["weight_g", { ...answer, weight_g: "0x10" }],
		["weight_g", { ...answer, weight_g: " 90 " }],
		["tracking_no", { ...answer, tracking_no: null }],
		["tracking_no", { ...answer, tracking_no: "80012" }],
		["tracking_no", { ...answer, tracking_no: 1.5 }],
		["status", { ...answer, status: null }],
		["recipient.name", { ...answer, recipient: { name: null } }],
		["recipient.name", { ...answer, recipient: { name: 41 } }],
		["recipient.phone", { ...answer, recipient: { name: "Ines Moreau", phone: 41 } }],
	]);
});

test("a wrong time is refused, and the error says where it is", () => {
	assertRefused([
		["eta", { ...answer, eta: "tomorrow" }],
		["eta", { ...answer, eta: 0 }],
		["eta", { ...answer, eta: "5" }],
		["eta", { ...answer, eta: "2026-03-04" }],
		["eta", { ...answer, eta: "2026-03-04T10:00:00" }],
		["eta", { ...answer, eta: "2026-03-04T10:00:00+05:00" }],
		["events[0].at", { ...answer, events: [{ at: null, place: "Lyon" }] }],
		["events[2].at", { ...answer, events: [...answer.events, { at: "", place: "Bern" }] }],
	]);
});

test("a day that is not in the calendar is refused", () => {
	assertRefused([
		["eta", { ...answer, eta: "2026-02-31T10:00:00Z" }],
		["events[0].at", { ...answer, events: [{ at: "2026-04-31T05:05:00Z", place: "Lyon" }] }],
	]);
});

test("a field that is missing is refused, and the error names it", () => {
	assertRefused(
		[
			["status", without("status")],
			["tracking_no", without("tracking_no")],
			["weight_g", without("weight_g")],
			["eta", without("eta")],
			["events", without("events")],
			["recipient", without("recipient")],
			["recipient.name", { ...answer, recipient: { phone: null } }],
			["events[1].at", { ...answer, events: [answer.events[0], { place: "Basel" }] }],
			["events[1].place", { ...answer, events: [answer.events[0], { at: "2026-03-03T05:05:00Z" }] }],
		],
		"is missing",
	);
});

test("a damaged list of scans is refused", () => {
	assertRefused([
		["events", { ...answer, events: null }],
		["events", { ...answer, events: {} }],
		["events[1]", { ...answer, events: [answer.events[0], null] }],
		["events[0].place", { ...answer, events: [{ at: "2026-03-02T18:20:00Z", place: 5 }] }],
	]);
});

test("an answer that is no parcel at all is refused", () => {
	for (const value of [null, undefined, "maintenance", []]) {
		assert.ok(outcome(value).refused, `${JSON.stringify(value)} was accepted as a parcel`);
	}
});
