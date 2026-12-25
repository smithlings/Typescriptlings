import { readFile } from "node:fs/promises";

interface Price {
	flight: string;
	cents: number;
}

async function loadPrices(path: string): Promise<Map<string, number>> {
	const text = await readFile(path, "utf8");
	const prices = JSON.parse(text) as Price[];
	return new Map(prices.map((price) => [price.flight, price.cents]));
}

export { loadPrices };
