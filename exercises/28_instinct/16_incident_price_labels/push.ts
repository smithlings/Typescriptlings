// I AM NOT DONE

// INC-4117, opened by the shops team on Monday:
//
//	Three shops opened with Saturday's prices. The report of the evening push
//	named one of them, so we repaired one. The other two were not in it at all.
//	And minutes after the evening was over, the process still had hundreds of
//	connections to shops open. Some shops always answer late or have switched
//	the controller off. That is normal.
//
// Nobody knows what is wrong, or whether it is one thing. Read push.ts and
// controller.ts and follow one shop that fails and one that never answers. Then
// fill in PREDICT.md.
//
// Done when: `pushPrices` sends the prices to every `Shop` at once:
//  - It resolves with a `Report` when every shop has answered or failed, or when
//    `signal` aborts.
//  - Each shop is in `updated` or in `failed`, in any order. One that has not
//    answered when `signal` aborts is in `failed`.
//  - After that, no request is open any more.
import { type Prices, PushError, type PushOptions, type Shop, sendPrices } from "./controller.ts";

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
