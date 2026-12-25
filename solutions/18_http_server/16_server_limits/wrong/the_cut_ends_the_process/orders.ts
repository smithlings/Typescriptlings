// Wrong: nobody catches the error of a body that was cut off
// Caught by: a client that stops in the middle of the body is cut off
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
	const order = await text(req);
	const signal = AbortSignal.timeout(limits.saveMs);
	try {
		await save(order, signal);
		res.writeHead(201).end("thank you");
	} catch {
		if (signal.aborted) res.writeHead(503).end("try again later");
		else res.writeHead(500).end("something went wrong");
	}
}
