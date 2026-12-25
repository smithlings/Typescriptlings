import type { PaymentsGateway } from "./gateway.ts";
import { retry } from "./retry.ts";

/** The nightly job: collects each payment and mails its receipt. */
export async function captureAll(
	gateway: PaymentsGateway,
	mailReceipt: (id: string) => Promise<void>,
	ids: readonly string[],
): Promise<{ done: string[]; failed: string[] }> {
	const done: string[] = [];
	const failed: string[] = [];
	for (const id of ids) {
		try {
			await retry(async () => {
				await gateway.capture(id);
				await mailReceipt(id);
			}, 3);
			done.push(id);
		} catch {
			failed.push(id);
		}
	}
	return { done, failed };
}
