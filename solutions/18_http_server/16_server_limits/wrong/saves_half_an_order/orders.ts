// Wrong: the error of the cut body is caught, and what had arrived until then is saved
// Caught by: a client that stops in the middle of the body is cut off
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

export interface Limits {
	headersMs: number;
	requestMs: number;
	saveMs: number;
}

export type Save = (order: string, signal: AbortSignal) => Promise<void>;

export function orderServer(save: Save, limits: Limits): Server {
	return createServer(
		{ headersTimeout: limits.headersMs, requestTimeout: limits.requestMs, connectionsCheckingInterval: 500 },
		(req, res) => void takeOrder(req, res, save, limits),
	);
}

async function takeOrder(req: IncomingMessage, res: ServerResponse, save: Save, limits: Limits): Promise<void> {
	let order = "";
	try {
		for await (const chunk of req.setEncoding("utf8")) order += chunk;
	} catch {
		// The client was cut off, and that must not end the process.
	}
	const signal = AbortSignal.timeout(limits.saveMs);
	try {
		await save(order, signal);
		res.writeHead(201).end("thank you");
	} catch {
		if (signal.aborted) res.writeHead(503).end("try again later");
		else res.writeHead(500).end("something went wrong");
	}
}
