// Wrong: waits for each shop before it asks the next, so a silent one holds up all after it
// Caught by: a shop that does not answer holds up no other
import { type Prices, PushError, type PushOptions, type Shop, sendPrices } from "./controller.ts";

export interface Report {
	updated: string[];
	failed: { shop: string; reason: string }[];
}

/** Sends the prices of the next day to all shops at once. The caller aborts signal when the evening is over. */
export async function pushPrices(prices: Prices, shops: readonly Shop[], options: PushOptions): Promise<Report> {
	const report: Report = { updated: [], failed: [] };
	for (const shop of shops) {
		try {
			await sendPrices(shop, prices, options);
			report.updated.push(shop.name);
		} catch (err) {
			if (!(err instanceof PushError)) throw err;
			report.failed.push({ shop: err.shop, reason: err.message });
		}
	}
	return report;
}
