// Wrong: ends the requests, and still reports only the first failure
// Caught by: every shop is in the report, also when several fail
import { type PushOptions, PushError, type Prices, type Shop, sendPrices } from "./controller.ts";

export interface Report {
	updated: string[];
	failed: { shop: string; reason: string }[];
}

/** Sends the prices of the next day to all shops at once. The caller aborts signal when the evening is over. */
export async function pushPrices(prices: Prices, shops: readonly Shop[], options: PushOptions): Promise<Report> {
	const report: Report = { updated: [], failed: [] };
	try {
		await Promise.all(
			shops.map(async (shop) => {
				await sendPrices(shop, prices, options);
				report.updated.push(shop.name);
			}),
		);
	} catch (err) {
		if (!(err instanceof PushError)) throw err;
		report.failed.push({ shop: err.shop, reason: err.message });
	}
	return report;
}
