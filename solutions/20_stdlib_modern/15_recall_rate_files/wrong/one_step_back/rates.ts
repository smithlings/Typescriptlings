// Wrong: goes back one evening and no further
// Caught by: three damaged evenings in a row are no trouble either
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
	const [newest = "", second = ""] = names.toSorted().toReversed();
	try {
		return await readRates(join(folder, newest));
	} catch {
		try {
			return await readRates(join(folder, second));
		} catch (cause) {
			throw new Error(`no file in ${folder} has usable rates`, { cause });
		}
	}
}
