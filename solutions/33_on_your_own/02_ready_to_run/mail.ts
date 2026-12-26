// This file is finished.

export interface Order {
	readonly id: string;
	readonly text: string;
}

/** Asks the mail service to send the receipt. Rejects if the service cannot be reached or does not do it. */
export async function sendReceipt(service: string, order: Order): Promise<void> {
	const res = await fetch(service, { method: "POST", body: JSON.stringify(order), signal: AbortSignal.timeout(10_000) });
	await res.body?.cancel();
	if (!res.ok) throw new Error(`the mail service answered ${res.status}`);
}
