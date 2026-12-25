// Wrong: a save that failed at once is answered like one that hangs
// Caught by: a save that fails is not a save that hangs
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
	const options = {
		headersTimeout: limits.headersMs,
		requestTimeout: limits.requestMs,
		connectionsCheckingInterval: 500,
	};
	return createServer(options, (req, res) => void takeOrder(req, res, save, limits));
}

async function takeOrder(req: IncomingMessage, res: ServerResponse, save: Save, limits: Limits): Promise<void> {
	let order: string;
	try {
		order = await text(req);
	} catch {
		return; // the client is gone, or was cut off: nobody is there to answer
	}
	const signal = AbortSignal.timeout(limits.saveMs);
	try {
		await save(order, signal);
		res.writeHead(201).end("thank you");
	} catch {
		res.writeHead(503).end("try again later");
	}
}
