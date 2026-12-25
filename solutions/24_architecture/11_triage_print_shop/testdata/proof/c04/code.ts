import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function loadLetterheads(dir: string): Map<string, string> {
	const letterheads = new Map<string, string>();
	for (const file of readdirSync(dir)) {
		letterheads.set(file, readFileSync(join(dir, file), "utf8"));
	}
	return letterheads;
}

export { loadLetterheads };
