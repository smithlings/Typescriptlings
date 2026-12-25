import assert from "node:assert/strict";
import { test } from "node:test";
import { assertCallers, type Caller } from "../../../runner/types.ts";
import { type JsonSchema, typeOf } from "./generate.ts";

/** Uses the generated type for a value that has to fit, and for one that must not. */
const fits = (schema: JsonSchema, value: string): Caller => ({ accepts: `export const value: ${typeOf(schema)} = ${value};` });
const fitsNot = (schema: JsonSchema, value: string): Caller => ({
	refuses: `export const value: ${typeOf(schema)} =\n${value};`,
	at: `export const value: ${typeOf(schema)} =\n${value};`,
	why: `The schema is ${JSON.stringify(schema)}.`,
});

test("single values", () =>
	assertCallers(import.meta.dirname, [
		fits({ type: "integer" }, "30"),
		fits({ type: "number" }, "2.5"),
		fits({ type: "string" }, '"lamp"'),
		fits({ type: "boolean" }, "true"),
		fitsNot({ type: "integer" }, '"30"'),
		fitsNot({ type: "string" }, "30"),
	]));

const Day: JsonSchema = { enum: ["wednesday", "saturday"] };

test("an enum allows its values and no others", () =>
	assertCallers(import.meta.dirname, [
		fits(Day, '"saturday"'),
		fitsNot(Day, '"monday"'),
		fits({ type: "string", enum: ['19" monitor'] }, "'19\" monitor'"),
		fits({ type: "string", enum: ["child's bike"] }, '"child\'s bike"'),
		fits({ type: "integer", enum: [1, 2] }, "2"),
		fitsNot({ type: "integer", enum: [1, 2] }, "3"),
	]));

test("an array, also of an enum and of arrays", () =>
	assertCallers(import.meta.dirname, [
		fits({ type: "array", items: { type: "integer" } }, "[5, 30]"),
		fitsNot({ type: "array", items: { type: "integer" } }, '["5"]'),
		fits({ type: "array", items: Day }, '["wednesday", "saturday"]'),
		fitsNot({ type: "array", items: Day }, '"wednesday"'),
		fits({ type: "array", items: { type: "array", items: { type: "string" } } }, '[["lamp"], []]'),
	]));

const Signup: JsonSchema = {
	type: "object",
	required: ["item", "contact"],
	properties: {
		item: { type: "string" },
		"minutes-needed": { type: "integer" },
		contact: { type: "object", required: ["phone"], properties: { phone: { type: "string" }, name: { type: "string" } } },
	},
};

test("an object, with fields that may be left out and objects inside", () =>
	assertCallers(import.meta.dirname, [
		fits(Signup, '{ item: "lamp", contact: { phone: "030123456" } }'),
		fits(Signup, '{ item: "lamp", "minutes-needed": 30, contact: { phone: "030123456", name: "Ida" } }'),
		fitsNot(Signup, '{ contact: { phone: "030123456" } }'),
		fitsNot(Signup, '{ item: "lamp", contact: { name: "Ida" } }'),
		fitsNot(Signup, '{ item: "lamp", "minutes-needed": "30", contact: { phone: "030123456" } }'),
		fits({ type: "object", properties: { note: { type: "string" } } }, "{}"),
	]));

test("a field can have any text as its name", () => {
	const field = (name: string): JsonSchema => ({ type: "object", required: [name], properties: { [name]: { type: "string" } } });
	return assertCallers(import.meta.dirname, [
		fits(field("opening hours"), '{ "opening hours": "10 to 14" }'),
		fits(field("child's age"), '{ "child\'s age": "8" }'),
		fits(field('19" monitor'), '{ \'19" monitor\': "broken" }'),
	]);
});

test("rules that a type cannot say do not stop it", () => {
	const minutes = { type: "integer", minimum: 5, maximum: 30, description: "How long it will take" };
	return assertCallers(import.meta.dirname, [fits(minutes, "45")]);
});

test("a schema that it does not know throws an Error", () => {
	const unknown: JsonSchema[] = [{ type: ["string", "null"] }, { type: "null" }, {}, JSON.parse('{ "anyOf": [{ "type": "string" }] }')];
	const inObjects = unknown.map((field) => ({ type: "object", properties: { field } }));
	const inArrays = unknown.map((items) => ({ type: "array", items }));
	for (const schema of [...unknown, ...inObjects, ...inArrays]) {
		let got: string;
		try {
			got = typeOf(schema);
		} catch (error) {
			assert.ok(Error.isError(error), `threw ${String(error)}, which is not an Error`);
			continue;
		}
		assert.fail(`wrote the type ${got} for ${JSON.stringify(schema)}`);
	}
});
