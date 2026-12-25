import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { callList, join, reach, readForm } from "./club.ts";

const head = 'import { type Form, join } from "./club.ts";\n';

test("somebody with an email can join", async () => {
	await assertCallers(import.meta.dirname, [{ accepts: `${head}join({ name: "Ida", email: "ida@example.org" });` }]);
	assert.equal(reach(join({ name: "Ida", email: "ida@example.org" })), "ida@example.org");
});

test("somebody with a phone number can join", async () => {
	await assertCallers(import.meta.dirname, [{ accepts: `${head}join({ name: "Tom", phone: "0151 234" });` }]);
	assert.equal(reach(join({ name: "Tom", phone: "0151 234" })), "0151 234");
});

test("somebody with both keeps both", () => {
	const ida = join({ name: "Ida", email: "ida@example.org", phone: "0170 555" });
	assert.equal(reach(ida), "ida@example.org");
	assert.deepEqual(callList([ida]), ["Ida: 0170 555"]);
});

test("a call with neither does not compile", () =>
	assertCallers(import.meta.dirname, [
		{ refuses: `${head}join({ name: "Noor" });`, at: 'join({ name: "Noor" })' },
		{ refuses: `${head}join({ name: "Noor", email: undefined });`, at: "join({" },
	]));

test("an object without email and phone is no member anywhere", () =>
	assertCallers(import.meta.dirname, [
		{
			refuses: 'import { reach } from "./club.ts";\nreach({ name: "Noor" });',
			at: "reach({",
			why: "join() is not the only way to a member, so the type itself has to say it.",
		},
		{ refuses: 'import type { Member } from "./club.ts";\nexport const noor: Member = { name: "Noor" };', at: "noor" },
		{
			refuses: 'import type { Member } from "./club.ts";\nexport const noor: Member = { name: "Noor", email: undefined };',
			at: "noor",
			why: "An email that is undefined reaches nobody.",
		},
		{
			refuses: 'import { callList } from "./club.ts";\ncallList([{ name: "Noor" }]);',
			at: "callList([",
			why: "Nobody would call Noor, and nobody would hear about it.",
		},
	]));

test("a form that nobody has read cannot join", () =>
	assertCallers(import.meta.dirname, [
		{
			refuses: `${head}export function send(form: Form): void {\n\tjoin(form);\n}`,
			at: "join(form)",
			why: "In a Form both boxes can be missing.",
		},
	]));

test("a form becomes a member if there is a way to reach that person", () => {
	const problems: string[] = [];
	const cases = [
		{ form: { name: "Ida", email: "ida@example.org", phone: "0170 555" }, to: "ida@example.org", calls: ["Ida: 0170 555"] },
		{ form: { name: "Tom", email: "", phone: "0151 234" }, to: "0151 234", calls: ["Tom: 0151 234"] },
		{ form: { name: "Mia", email: "mia@example.org", phone: "" }, to: "mia@example.org", calls: [] },
		{ form: { name: "Jan", email: "   ", phone: " 040 77 " }, to: "040 77", calls: ["Jan: 040 77"] },
		{ form: { name: "Eva", email: " eva@example.org", phone: "  " }, to: "eva@example.org", calls: [] },
		{ form: { name: "Kim", phone: "0" }, to: "0", calls: ["Kim: 0"] },
	];
	for (const { form, to, calls } of cases) {
		const member = readForm(form);
		const got = member === undefined ? undefined : { to: reach(member), calls: callList([member]) };
		try {
			assert.deepEqual(got, { to, calls });
		} catch {
			problems.push(`${JSON.stringify(form)}\n    gives ${JSON.stringify(got)}\n    want  ${JSON.stringify({ to, calls })}`);
		}
	}
	assert.ok(problems.length === 0, problems.join("\n"));
});

test("a form without any way to reach that person is no member", () => {
	for (const form of [{ name: "Noor" }, { name: "Noor", email: "", phone: "" }, { name: "Noor", email: " ", phone: undefined }]) {
		assert.equal(readForm(form), undefined, `${JSON.stringify(form)} became a member`);
	}
});

test("nothing silences the compiler", () =>
	assertNoEscapes(import.meta.dirname, { why: "the club calls people on the word of this type" }));
