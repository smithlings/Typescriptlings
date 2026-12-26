// Sound: the limits as properties of the server, a body read by hand, and one catch for everything
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
export interface Limits {
	headersMs: number;
	/** For the headers and the body together. */
	requestMs: number;
	saveMs: number;
}

/** Stores an order. Stops and rejects when the signal aborts. */
export type Save = (order: string, signal: AbortSignal) => Promise<void>;

export function orderServer(save: Save, limits: Limits): Server {
	const server = createServer({ connectionsCheckingInterval: 1000 }, (req, res) => {
		takeOrder(req, res, save, limits).catch(() => {
			if (!res.headersSent && !res.destroyed) res.writeHead(500).end("something went wrong");
		});
	});
	server.headersTimeout = limits.headersMs;
	server.requestTimeout = limits.requestMs;
	return server;
}

async function takeOrder(req: IncomingMessage, res: ServerResponse, save: Save, limits: Limits): Promise<void> {
	let order = "";
	for await (const chunk of req.setEncoding("utf8")) order += chunk;
	const stop = new AbortController();
	const timer = setTimeout(() => stop.abort(new Error("the save took too long")), limits.saveMs);
	try {
		await save(order, stop.signal);
		res.writeHead(201).end("thank you");
	} catch (err) {
		if (err !== stop.signal.reason) throw err;
		res.writeHead(503).end("try again later");
	} finally {
		clearTimeout(timer);
	}
}
