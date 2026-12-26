export interface Event {
	type: string;
	data: unknown;
}

export function readEvent(body: string): Event {
	const event = JSON.parse(
		body,
	) as Event;
	return event;
}

export function readUnknown(body: string): unknown {
	return JSON.parse(body) as unknown;
}

export function readRefund(body: string): { cents: number } {
	return JSON.parse(body) as unknown as { cents: number };
}

export function readPayout(body: string): { id: string } {
	return <{ id: string }>JSON.parse(body);
}
