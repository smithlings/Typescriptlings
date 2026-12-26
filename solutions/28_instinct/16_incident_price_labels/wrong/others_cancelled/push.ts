// Wrong: cancels the other requests at the first failure
// Caught by: every shop is in the report, also when several fail
import { type PushOptions, PushError, type Prices, type Shop, sendPrices } from "./controller.ts";

export interface Report {
	updated: string[];
	failed: { shop: string; reason: string }[];
}

/** Sends the prices of the next day to all shops at once. The caller aborts signal when the evening is over. */
export async function pushPrices(prices: Prices, shops: readonly Shop[], options: PushOptions): Promise<Report> {
	const report: Report = { updated: [], failed: [] };
	const first = new AbortController();
	const signal = AbortSignal.any([options.signal, first.signal]);
	await Promise.all(
		shops.map(async (shop) => {
			try {
				await sendPrices(shop, prices, { ...options, signal });
				report.updated.push(shop.name);
			} catch (err) {
				if (!(err instanceof PushError)) throw err;
				report.failed.push({ shop: err.shop, reason: err.message });
				first.abort();
			}
		}),
	);
	return report;
}
