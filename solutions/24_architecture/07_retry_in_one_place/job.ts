import type { PaymentsGateway } from "./gateway.ts";
import { retry } from "./retry.ts";

/** The nightly capture job. It owns the retry budget: 3 attempts per payment. */
export async function captureAll(gateway: PaymentsGateway, ids: readonly string[]): Promise<{ captured: string[]; failed: string[] }> {
	const captured: string[] = [];
	const failed: string[] = [];
	for (const id of ids) {
		try {
			await retry(() => gateway.capture(id), 3);
			captured.push(id);
		} catch {
			failed.push(id);
		}
	}
	return { captured, failed };
}
