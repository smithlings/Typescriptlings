import { existsSync, readFileSync } from "node:fs";
import { read } from "./list.ts";

function fail(reason: string): never {
	console.error(reason);
	process.exit(2);
}

const [file, ...more] = process.argv.slice(2);
if (!file || more.length > 0) fail("Please name one list, such as march.txt");
if (!existsSync(file)) fail(`There is no file ${file}`);
const reading = read(readFileSync(file, "utf8"));
if (!reading.ok) fail(`I cannot read line ${reading.line} of ${file}`);

let total = 0;
for (const { name, cents } of reading.items.sort((a, b) => b.cents - a.cents)) {
	total += cents;
	console.log((cents / 100).toFixed(2), name);
}
console.log((total / 100).toFixed(2), "total");
