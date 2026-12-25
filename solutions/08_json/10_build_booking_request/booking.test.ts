import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { type Booking, toRequestBody } from "./booking.ts";

const booking = (changes: Partial<Booking> = {}): Booking => ({
	id: "B-204",
	guestName: "Ida Berg",
	arrival: new Date("2026-07-04T15:00:00Z"),
	nights: 3,
	priceCents: 24_850,
	extras: new Map([["TENT", 2]]),
	note: "Late, by train",
	staffRemark: "Paid late last year",
	...changes,
});

/** What the portal reads. */
const sent = (changes?: Partial<Booking>) => JSON.parse(toRequestBody(booking(changes)));

const zone = process.env.TZ;
afterEach(() => {
	if (zone === undefined) delete process.env.TZ;
	else process.env.TZ = zone;
});

test("a booking goes out as PORTAL.md describes it", () => {
	assert.deepEqual(sent(), {
		reference: "B-204",
		guest_name: "Ida Berg",
		arrival_day: "2026-07-04",
		nights: 3,
		price: "248.50",
		extras: [{ code: "TENT", quantity: 2 }],
		note: "Late, by train",
	});
});

test("the arrival is the day at the campsite, on any computer", () => {
	const problems: string[] = [];
	for (const tz of ["America/New_York", "UTC", "Asia/Tokyo"]) {
		process.env.TZ = tz;
		for (const [moment, day] of [
			["2026-07-04T21:59:00Z", "2026-07-04"],
			["2026-07-04T22:30:00Z", "2026-07-05"],
			["2026-03-30T22:30:00Z", "2026-03-31"],
			["2026-10-26T22:30:00Z", "2026-10-26"],
			["2026-12-31T22:30:00Z", "2026-12-31"],
			["2026-12-31T23:30:00Z", "2027-01-01"],
		] as const) {
			const got = sent({ arrival: new Date(moment) }).arrival_day;
			if (got !== day) problems.push(`${moment} is ${day} at the campsite, and a computer in ${tz} sent ${JSON.stringify(got)}`);
		}
	}
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("the price is a text with two digits after the point", () => {
	for (const [cents, price] of [
		[24_800, "248.00"],
		[5, "0.05"],
		[0, "0.00"],
		[123_456_789, "1234567.89"],
	] as const) {
		assert.equal(sent({ priceCents: cents }).price, price, `for ${cents} cents`);
	}
});

test("extras are a list, also when there are none", () => {
	const extras = new Map([
		["TENT", 1],
		["DOG", 2],
	]);
	const list: { code: string }[] = sent({ extras }).extras;
	assert.deepEqual(
		list.toSorted((a, b) => a.code.localeCompare(b.code)),
		[
			{ code: "DOG", quantity: 2 },
			{ code: "TENT", quantity: 1 },
		],
	);
	assert.deepEqual(sent({ extras: new Map() }).extras, []);
	assert.deepEqual(sent({ extras: new Map([["DOG", 0]]) }).extras, [{ code: "DOG", quantity: 0 }], "the guest took the dog back");
});

test("a note that nobody spoke of is left out", () => {
	assert.ok(!("note" in sent({ note: undefined })), "with this field in the body the portal changes the note that it has");
});

test("a note that was taken back is null, and an empty one is empty", () => {
	assert.equal(sent({ note: null }).note, null, "without null the portal keeps the old note");
	assert.equal(sent({ note: "" }).note, "");
});

test("a field that the portal does not know is not sent", () => {
	const later = { ...booking(), passport: "C01X" };
	const body = toRequestBody(later);
	assert.doesNotMatch(body, /C01X|passport/, "Booking got a new field, and it went to the portal");
	assert.doesNotMatch(body, /Paid late/, "the guest reads the portal");
});

test("the booking stays as it was", () => {
	const mine = booking();
	toRequestBody(mine);
	assert.deepEqual(mine, booking());
});

test("the program keeps its own time zone", () => {
	process.env.TZ = "Asia/Tokyo";
	sent();
	assert.equal(process.env.TZ, "Asia/Tokyo", "every other date in the program is now read in another place");
});
