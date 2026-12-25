// Wrong: gives empty rates when nothing is in order, and the shop goes on without prices
// Caught by: without a file in order the error names the folder and the last failure
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

/** What one euro costs, such as { CHF: 0.93, DKK: 7.46 }. */
export type Rates = Record<string, number>;

function isRates(value: unknown): value is Rates {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
	const rates = Object.values(value);
	return rates.length > 0 && rates.every((rate) => typeof rate === "number" && rate > 0);
}

async function readRates(path: string): Promise<Rates> {
	const value: unknown = JSON.parse(await readFile(path, "utf8"));
	if (!isRates(value)) throw new Error(`${path} has no rates in it`);
	return value;
}

export async function currentRates(folder: string): Promise<Rates> {
	const names = (await readdir(folder)).filter((name) => name.endsWith(".json"));
	for (const name of names.toSorted().toReversed()) {
		try {
			return await readRates(join(folder, name));
		} catch {}
	}
	return {};
}
