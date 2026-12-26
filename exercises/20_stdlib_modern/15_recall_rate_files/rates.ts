// I AM NOT DONE

// A web shop shows its prices in euros, francs and kroner. Every evening a job
// puts a file with the exchange rates of the day into a folder, such as
// 2026-07-14.json. The shop reads the newest file. When that one is missing or
// damaged, it is meant to use the newest one that is in order.
//
// This morning the shop answered every visitor with an error. The file from
// yesterday evening had only its first half. The one from the day before was
// in order, and the shop did not use it.
//
// Done when: `currentRates` gives the `Rates` of the newest file in the folder that
// is in order. A file that cannot be read, is not JSON, or has something other than
// rates above 0 is passed over. When no file is in order, it rejects with an `Error` that
// names the folder and has the last failure as its cause.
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
	let cause: unknown;
	for (const name of names.toSorted().toReversed()) {
		try {
			return readRates(join(folder, name));
		} catch (err) {
			cause = err;
		}
	}
	throw new Error(`no file in ${folder} has usable rates`, { cause });
}
