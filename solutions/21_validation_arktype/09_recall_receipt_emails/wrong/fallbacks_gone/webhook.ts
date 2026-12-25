// Wrong: removes both fallbacks, so customers without a name get no receipt
// Caught by: a customer without a name is greeted without one
/** What the provider's documentation says a webhook body looks like. Nobody has checked it yet. */
interface Envelope {
	data?: {
		order?: { id?: unknown; total_cents?: unknown };
		customer?: { email?: unknown; name?: unknown };
	};
}

/** Takes the fields we use out of the provider's envelope, under our own names. */
export function unpack(body: unknown): Record<string, unknown> {
	const data = (body as Envelope | null)?.data;
	return {
		orderId: data?.order?.id,
		totalCents: data?.order?.total_cents,
		email: data?.customer?.email,
		name: data?.customer?.name,
	};
}
