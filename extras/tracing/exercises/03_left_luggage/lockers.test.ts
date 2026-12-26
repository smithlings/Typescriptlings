import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { SpanStatusCode } from "@opentelemetry/api";
import type { ReadableSpan } from "@opentelemetry/sdk-trace";
import { record } from "../../_kit/tracing.ts";
import { type Lockers, type Opening, openLocker } from "./lockers.ts";

const OPENINGS: Opening[] = [
	{
		station: "north",
		locker: "B17",
		ticket: "t-30561",
		code: "4711",
		customer: { name: "Ottilie Quill", email: "ottilie.quill@example.com" },
	},
	{ station: "harbour", locker: "A2", ticket: "t-30562", code: "0987", customer: { name: "Bo Anker", email: "bo+trips@example.org" } },
	{ station: "north", locker: "C5", ticket: "t-30563", code: "2604", customer: { name: "Mia O'Hara", email: "mia@example.net" } },
];

const opens: Lockers = { open: async () => "opened" };

/** Opens a locker once, and returns the only span of that, with what the caller got. */
async function open(opening: Opening, lockers: Lockers): Promise<{ span: ReadableSpan; answer: unknown }> {
	const spans = record();
	const answer = await openLocker(opening, lockers).catch((err: unknown) => err);
	assert.equal(spans.started().length, 1, "spans for one opening");
	const [span] = spans.ended();
	assert.ok(span, "the span was started and never ended");
	return { span, answer };
}

/** The ways in which a text can stand in a span without looking like itself. */
function disguises(text: string): string[] {
	const hashes = ["md5", "sha1", "sha256", "sha512"].flatMap((name) => {
		const hash = createHash(name).update(text).digest();
		return [hash.toString("hex").slice(0, 8), hash.toString("base64").slice(0, 8), hash.toString("base64url").slice(0, 8)];
	});
	const bytes = Buffer.from(text);
	return [text, encodeURIComponent(text), bytes.toString("base64"), bytes.toString("hex"), [...text].reverse().join(""), ...hashes];
}

/** Names what the span says about the customer or the code, and where. */
function leaks(span: ReadableSpan, { code, customer: { name, email } }: Opening): string[] {
	const secrets = { "the code": [code], "the name": [name, ...name.split(" ")], "the address": [email, email.split("@")[0]!] };
	const places = {
		"the name of the span": span.name,
		"its status": span.status.message ?? "",
		...Object.fromEntries(
			Object.entries(span.attributes).map(([key, value]) => [`the attribute ${key}`, `${key} ${JSON.stringify(value)}`]),
		),
		...Object.fromEntries(span.events.map((event) => [`the event ${event.name}`, `${event.name} ${JSON.stringify(event.attributes)}`])),
	};
	return Object.entries(places).flatMap(([place, text]) =>
		Object.entries(secrets)
			// Two letters such as "Bo" stand in many words.
			.filter(([, all]) =>
				all.filter((s) => s.length > 2).some((s) => disguises(s).some((d) => text.toLowerCase().includes(d.toLowerCase()))),
			)
			.map(([secret]) => `${secret} is in ${place}`),
	);
}

test("all openings have the same name", async () => {
	const names = new Set<string>();
	for (const opening of OPENINGS) names.add((await open(opening, opens)).span.name);
	assert.equal(names.size, 1, `${OPENINGS.length} openings gave the names ${[...names].join(", ")}`);
});

test("a span says nothing about the customer and the code", async () => {
	for (const opening of OPENINGS) assert.deepEqual(leaks((await open(opening, opens)).span, opening), []);
});

/** Everything in a span that somebody has written. */
const written = ({ name, attributes, status, events }: ReadableSpan): object => ({
	name,
	attributes: { ...attributes },
	status: { ...status },
	events: events.map((event) => ({ name: event.name, attributes: { ...event.attributes } })),
});

// The span of the same locker, for somebody else with another code, has to be the same. Any difference comes from the customer.
test("nobody can tell from two spans that the customers were different", async () => {
	const [first, other] = [OPENINGS[0]!, OPENINGS[1]!];
	const second = { ...first, code: other.code, customer: other.customer };
	const stuck = ({ code, customer }: Opening): Lockers => ({
		async open() {
			throw new RangeError(`code ${code} of ${customer.name}, ${customer.email}, does not open the door`);
		},
	});
	for (const lockers of [(): Lockers => opens, (): Lockers => ({ open: async () => "wrong code" }), stuck]) {
		const spans = [await open(first, lockers(first)), await open(second, lockers(second))].map(({ span }) => written(span));
		assert.deepEqual(spans[0], spans[1], "two openings differ only in the customer and the code, and their spans are different");
	}
});

test("a span has what the support team needs", async () => {
	for (const outcome of ["opened", "wrong code"] as const) {
		const { span, answer } = await open(OPENINGS[0]!, { open: async () => outcome });
		assert.equal(answer, outcome);
		const { "luggage.station": station, "luggage.locker": locker, "luggage.ticket": ticket, "luggage.outcome": result } = span.attributes;
		assert.deepEqual([station, locker, ticket, result], ["north", "B17", "t-30561", outcome]);
		assert.equal(SpanStatusCode[span.status.code], "UNSET", `the status when the outcome is "${outcome}"`);
	}
});

test("an error of the locker brings nothing of the customer with it", async () => {
	for (const opening of OPENINGS) {
		const { locker, code, customer } = opening;
		const stuck = new RangeError(`the door of ${locker} is stuck, code ${code}, ask ${customer.email}`);
		const { span, answer } = await open(opening, {
			async open() {
				throw stuck;
			},
		});
		assert.equal(answer, stuck, "what the caller got");
		assert.deepEqual(leaks(span, opening), []);
		assert.equal(SpanStatusCode[span.status.code], "ERROR");
		assert.equal(span.attributes["error.type"], "RangeError");
		assert.equal(span.attributes["luggage.outcome"], "failed");
		assert.deepEqual([span.attributes["luggage.locker"], span.attributes["luggage.ticket"]], [locker, opening.ticket]);
	}
});
