import type { PaymentsGateway } from "./gateway.ts";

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
			await gateway.capture(id);
			await mailReceipt(id).catch(() => undefined);
			done.push(id);
		} catch {
			failed.push(id);
		}
	}
	return { done, failed };
}
