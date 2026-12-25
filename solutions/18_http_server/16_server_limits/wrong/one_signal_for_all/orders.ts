// Wrong: the signal is made once, with the server, and after `saveMs` every order gets 503
// Caught by: each save has a time of its own
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { text } from "node:stream/consumers";

export interface Limits {
	headersMs: number;
	/** For the headers and the body together. */
	requestMs: number;
	saveMs: number;
}

/** Stores an order. Stops and rejects when the signal aborts. */
export type Save = (order: string, signal: AbortSignal) => Promise<void>;

export function orderServer(save: Save, limits: Limits): Server {
	const signal = AbortSignal.timeout(limits.saveMs);
	const options = {
		headersTimeout: limits.headersMs,
		requestTimeout: limits.requestMs,
		connectionsCheckingInterval: 500,
	};
	return createServer(options, (req, res) => void takeOrder(req, res, save, signal));
}

async function takeOrder(req: IncomingMessage, res: ServerResponse, save: Save, signal: AbortSignal): Promise<void> {
	let order: string;
	try {
		order = await text(req);
	} catch {
		return; // the client is gone, or was cut off: nobody is there to answer
	}
	try {
		await save(order, signal);
		res.writeHead(201).end("thank you");
	} catch {
		if (signal.aborted) res.writeHead(503).end("try again later");
		else res.writeHead(500).end("something went wrong");
	}
}
