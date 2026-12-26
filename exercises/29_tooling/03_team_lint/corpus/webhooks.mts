export type Handler = (payload: unknown) => void;

const handlers: Record<string, Handler> = {};

export function on(event: string, handler: Handler): void {
	handlers[event] = handler;
}

export function dispatch(event: string, payload: unknown): boolean {
	const handler = handlers[event];
	if (handler == undefined) return false;
	handler(payload);
	return true;
}

export function signatureOf(headers: Record<string, string>): string | undefined {
	return headers["x-signature"];
}

export function log(entries: any[]): void {
	for (const e of entries) console.info(e);
}
