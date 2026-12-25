// Sound: a catch on the promise asks for the next file, so no try is needed at all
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

function firstGood(folder: string, names: readonly string[], cause?: unknown): Promise<Rates> {
	const [name, ...older] = names;
	if (name === undefined) return Promise.reject(new Error(`no file in ${folder} has usable rates`, { cause }));
	return readRates(join(folder, name)).catch((err: unknown) => firstGood(folder, older, err));
}

export async function currentRates(folder: string): Promise<Rates> {
	const names = (await readdir(folder)).filter((name) => name.endsWith(".json"));
	return firstGood(folder, names.toSorted().toReversed());
}
