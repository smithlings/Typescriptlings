// Checks from the second attack on this exercise. Run them with node --test on this file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readCsv } from "../csv.ts";

async function* arrive(...pieces: string[]): AsyncGenerator<Uint8Array, void, undefined> {
	for (const p of pieces) yield new TextEncoder().encode(p);
}
const lines = (...pieces: string[]): Promise<string[][]> => Array.fromAsync(readCsv(arrive(...pieces)));
test("probe: an empty piece between two quotes (an_empty_piece_ends_the_quotes)", async () =>
	assert.deepEqual(await lines('"a"', "", '"b",c\n'), [['a"b', "c"]]));
test("probe: the file ends right after a quote (refuses_a_quote_at_the_end)", async () =>
	assert.deepEqual(await lines('Ann,"Leeds"'), [["Ann", "Leeds"]]));
test("probe: spaces in a field stay (trims_the_fields)", async () => assert.deepEqual(await lines('" Ann ", x\n'), [[" Ann ", " x"]]));
test("probe: one empty field without a line end (loses_a_lone_empty_field)", async () =>
	assert.deepEqual(await lines('a\n""'), [["a"], [""]]));
test("probe: every two cuts", async () => {
	const f = 'Zoé,"a ""b"" 🎼"\r\n"","x\r\ny"\r\n';
	const all = new TextEncoder().encode(f);
	for (let i = 0; i <= all.length; i++)
		for (let j = i; j <= all.length; j++) {
			const got = await Array.fromAsync(
				readCsv(
					(async function* () {
						yield all.subarray(0, i);
						yield all.subarray(i, j);
						yield new Uint8Array();
						yield all.subarray(j);
					})(),
				),
			);
			assert.deepEqual(
				got,
				[
					["Zoé", 'a "b" 🎼'],
					["", "x\r\ny"],
				],
				`${i},${j}`,
			);
		}
});
test("probe: a file cut inside a letter, outside quotes", async (t) => {
	const got = await Array.fromAsync(
		readCsv(
			(async function* () {
				yield new TextEncoder().encode("Ann,Zoé").subarray(0, -1);
			})(),
		),
	).catch(String);
	t.diagnostic(`cut inside the last letter gives ${JSON.stringify(got)}`);
});
test("probe: BOM", async (t) => t.diagnostic(JSON.stringify(await lines("\uFEFFname,city\n"))));
