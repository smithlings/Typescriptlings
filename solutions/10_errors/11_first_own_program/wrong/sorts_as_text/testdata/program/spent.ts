// Wrong: a list of texts is sorted by its first letter, so 9.00 comes before 1200.00
// Caught by: the list from the brief is added up
// Adds up what was spent on each thing. Usage: node spent.ts FILE
import { readFileSync } from "node:fs";

/** Digits, and maybe a dot with one or two more. Number() alone also takes "1e3" and "Infinity". */
const AMOUNT = /^-?\d+(\.\d\d?)?$/;

/** The lines to print for the text of a list. Throws for a line that it cannot read. */
function report(list: string): string[] {
	const cents = new Map<string, number>();
	let total = 0;
	for (const [i, raw] of list.split("\n").entries()) {
		const line = raw.trim();
		if (line === "") continue;
		const space = line.indexOf(" ");
		const text = line.slice(0, space);
		if (space < 0 || !AMOUNT.test(text)) {
			throw new Error(`line ${i + 1} is "${line}", and it should look like: 12.50 food`);
		}
		const amount = Math.round(Number(text) * 100);
		const name = line.slice(space + 1).trim();
		cents.set(name, (cents.get(name) ?? 0) + amount);
		total += amount;
	}
	const show = (name: string, sum: number): string => `${(sum / 100).toFixed(2)} ${name}`;
	const lines = [...cents].map(([name, sum]) => show(name, sum));
	return [...lines.toSorted().toReversed(), show("total", total)];
}

try {
	const [, , file, more] = process.argv;
	if (file === undefined || more !== undefined) throw new Error("Name one file. For example: node spent.ts march.txt");
	for (const line of report(readFileSync(file, "utf8"))) console.log(line);
} catch (err) {
	console.error(Error.isError(err) ? err.message : String(err));
	process.exitCode = 1;
}
