import { type PushOptions, type Prices, type Shop, sendPrices } from "./controller.ts";

export interface Report {
	updated: string[];
	failed: { shop: string; reason: string }[];
}

/** Sends the prices of the next day to all shops at once. The caller aborts signal when the evening is over. */
export async function pushPrices(prices: Prices, shops: readonly Shop[], options: PushOptions): Promise<Report> {
	const report: Report = { updated: [], failed: [] };
	const over = new Promise<never>((_, reject) => {
		options.signal.addEventListener("abort", () => reject(options.signal.reason));
	});
	await Promise.all(
		shops.map(async (shop) => {
			try {
				await Promise.race([sendPrices(shop, prices, options), over]);
				report.updated.push(shop.name);
			} catch (err) {
				report.failed.push({ shop: shop.name, reason: String(err) });
			}
		}),
	);
	return report;
}
