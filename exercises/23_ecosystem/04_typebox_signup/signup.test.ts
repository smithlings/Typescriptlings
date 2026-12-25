import assert from "node:assert/strict";
import { test } from "node:test";
import Format from "typebox/format";
import Schema from "typebox/schema";
import { assertCallers } from "../../../runner/types.ts";
import { readSignup, SignupBody } from "./signup.ts";

const lamp = { item: "lamp", day: "saturday", phone: "030123456" };
const noPhones = [
	"no idea",
	"",
	"+",
	"12345",
	"+12345",
	"1234567890123456",
	"call 030123456",
	"030123456, evenings",
	"030 123456",
	"030+123456",
	"++030123456",
];

test("a phone number that nobody can call is refused", () => {
	const accepted = noPhones.filter((phone) => "signup" in readSignup({ ...lamp, phone }));
	assert.deepEqual(accepted, [], `accepted as phone numbers: ${JSON.stringify(accepted)}`);
});

test("a good signup is accepted as it is", () => {
	for (const phone of ["030123456", "+4930123456", "123456", "123456789012345", "+123456789012345"]) {
		assert.deepEqual(readSignup({ ...lamp, phone }), { signup: { ...lamp, phone } });
	}
	const signup = { ...lamp, day: "wednesday", note: "it flickers" };
	assert.deepEqual(readSignup(signup), { signup });
});

test("a key that the cafe does not know is refused", () => {
	const got = readSignup({ ...lamp, paid: true });
	assert.ok("errors" in got, `a signup with "paid": true came through as ${JSON.stringify(got)}`);
});

test("whoever has only the printed schema refuses the same signups", () => {
	// Another program knows nothing of formats or functions that were added in this one.
	Format.Reset();
	const printed = JSON.stringify(SignupBody);
	const app = Schema.Compile(JSON.parse(printed));
	assert.ok(app.Check(lamp), `the printed schema refuses a good signup: ${printed}`);
	const wrong = [...noPhones.map((phone) => ({ ...lamp, phone })), { ...lamp, paid: true }, { ...lamp, day: "monday" }];
	const accepted = wrong.filter((signup) => app.Check(signup));
	assert.deepEqual(accepted, [], `the app has only this text: ${printed}\nand it accepts ${JSON.stringify(accepted)}`);
});

const head = 'import type { Signup } from "./signup.ts";\n';

test("the type allows the days that the schema allows", () =>
	assertCallers(import.meta.dirname, [
		{ accepts: `${head}export const lamp: Signup = { item: "lamp", day: "saturday", phone: "030123456" };` },
		{ accepts: `${head}export const lamp: Signup = { item: "lamp", day: "wednesday", phone: "030123456", note: "it flickers" };` },
		{
			refuses: `${head}export const lamp: Signup = { item: "lamp", day: "monday", phone: "030123456" };`,
			at: "lamp:",
			why: "The cafe is closed on a monday. The schema knows that, and the type does not.",
		},
	]));
