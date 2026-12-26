import assert from "node:assert/strict";
import { test } from "node:test";
import { readCsv } from "./csv.ts";

const bytes = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

async function* arrive(pieces: readonly Uint8Array[]): AsyncGenerator<Uint8Array, void, undefined> {
	yield* pieces;
}

/** All lines of a file that arrives in these pieces. */
const lines = (...pieces: (string | Uint8Array)[]): Promise<string[][]> =>
	Array.fromAsync(readCsv(arrive(pieces.map((piece) => (typeof piece === "string" ? bytes(piece) : piece)))));

test("a file in one piece is a list of lines", async () => {
	const want = [
		["name", "city"],
		["Ann", "Leeds"],
	];
	assert.deepEqual(await lines("name,city\nAnn,Leeds\n"), want);
	assert.deepEqual(await lines("name,city\r\nAnn,Leeds\r\n"), want, "lines that end with \\r\\n");
	assert.deepEqual(await lines("name,city\nAnn,Leeds"), want, "the last line ends with the file");
	assert.deepEqual(
		await lines("Ann,,\n,Bo,"),
		[
			["Ann", "", ""],
			["", "Bo", ""],
		],
		"empty fields",
	);
	assert.deepEqual(await lines(""), [], "an empty file");
});

test("a comma in quotes belongs to the field", async () => {
	assert.deepEqual(await lines('"Miller, Ann",Leeds\n"",Hull\n'), [
		["Miller, Ann", "Leeds"],
		["", "Hull"],
	]);
});

test("a line end in quotes belongs to the field", async () => {
	assert.deepEqual(await lines('Ann,"2 Mill Lane\nLeeds"\nBo,"Dock 4\r\nHull"\r\n'), [
		["Ann", "2 Mill Lane\nLeeds"],
		["Bo", "Dock 4\r\nHull"],
	]);
});

test("a field keeps its spaces", async () => {
	assert.deepEqual(await lines(' Ann ," Leeds "\n Bo,Hull \n'), [
		[" Ann ", " Leeds "],
		[" Bo", "Hull "],
	]);
});

test("the file can end right after a quote", async () => {
	assert.deepEqual(await lines('Ann,"Leeds"'), [["Ann", "Leeds"]]);
	assert.deepEqual(await lines('Ann,"Le""eds"""'), [["Ann", 'Le"eds"']]);
});

test("two quotes alone are a line with one empty field", async () => {
	assert.deepEqual(await lines('Ann\n""\nBo\n'), [["Ann"], [""], ["Bo"]]);
	assert.deepEqual(await lines('Ann\n""'), [["Ann"], [""]], "as the last line, without a line end");
});

test("two quotes in quotes are one", async () => {
	assert.deepEqual(await lines('"Ann ""Annie"" Lee",Leeds\n"""Bo""",""""\n'), [
		['Ann "Annie" Lee', "Leeds"],
		['"Bo"', '"'],
	]);
});

const FILE = 'name,note\r\nZoé,"Bach, ""Das Musikalische Opfer"""\r\n"Ødegård 🎼","1st floor\r\nring twice"\nBo,""\r\n"",end';
const WANT = [
	["name", "note"],
	["Zoé", 'Bach, "Das Musikalische Opfer"'],
	["Ødegård 🎼", "1st floor\r\nring twice"],
	["Bo", ""],
	["", "end"],
];

test("the file is the same wherever it is cut", async () => {
	const whole = bytes(FILE);
	for (let at = 0; at <= whole.length; at++) {
		const [before, after] = [whole.subarray(0, at), whole.subarray(at)];
		const where = `cut between ${JSON.stringify(new TextDecoder().decode(before).slice(-8))} and ${JSON.stringify(new TextDecoder().decode(after).slice(0, 8))}`;
		assert.deepEqual(await lines(before, after), WANT, where);
	}
	assert.deepEqual(await lines(...Array.from(whole, (byte) => Uint8Array.of(byte))), WANT, "every byte comes alone");
	const thin = Array.from(whole, (byte) => [Uint8Array.of(byte), new Uint8Array()]).flat();
	assert.deepEqual(await lines(new Uint8Array(), ...thin), WANT, "every byte comes alone, with an empty piece after it");
});

test("each line is given out before the next piece is asked for", async () => {
	let asked = 0;
	const pieces = ["name,city\nAnn,Leeds\nB", "o,Hull\nCy,Y", "ork\n"];
	const source = async function* (): AsyncGenerator<Uint8Array, void, undefined> {
		for (const piece of pieces) {
			asked++;
			yield bytes(piece);
		}
	};
	const seen: string[] = [];
	for await (const [name] of readCsv(source())) seen.push(`${name} after ${asked}`);
	assert.deepEqual(seen, ["name after 1", "Ann after 1", "Bo after 2", "Cy after 3"]);
});

test("a file that stops inside quotes is an error, after the lines that are whole", async () => {
	const seen: string[][] = [];
	await assert.rejects(async () => {
		for await (const line of readCsv(arrive([bytes('Ann,Leeds\n"Bo'), bytes(", Hull\nCy,York\n")]))) seen.push(line);
	}, Error);
	assert.deepEqual(seen, [["Ann", "Leeds"]]);
});
