// A server waits for its clients, and some never finish: a phone loses its signal in the
// middle of a request, or somebody opens a thousand connections on purpose and sends one
// letter a minute. Each of them holds a connection and memory. Your own work can hang too:
// a save waits for a database that does not answer, and the client waits with it.
//
// So every wait needs an end. node:http has two for the request, among the options of
// `createServer`, in milliseconds:
//
//	headersTimeout    from the start of a request until all of its headers are there
//	requestTimeout    from the start of a request until its last byte is there
//
// The second one contains the first: `createServer` throws if `headersTimeout` is longer than
// `requestTimeout`. Without them it is a minute, and five minutes. Node does not set an alarm
// for each client. It looks at all connections from time to time, every
// `connectionsCheckingInterval` milliseconds, and cuts off those that are too late. That is
// 30 seconds if you say nothing.
//
// When a request is cut off, whoever is reading its body gets an error. A rejected promise
// that nobody catches ends the whole process, with all other clients.
//
// How long your own work may take, node cannot know. `AbortSignal.timeout(ms)` tells the
// work when its time is over.
//
// Done when: `orderServer`, the server of a cake shop that takes orders with POST, keeps its
// `Limits`:
//  - A client whose headers or whole request take too long is cut off, at most a second
//    after the limit. It does not help to send a letter now and then.
//  - An order that did not arrive whole is not saved.
//  - A `Save` that takes too long is stopped through its signal, and the client gets 503. The
//    time of each save begins with that save.
//  - A save that fails is a 500. A save within its limit is a 201, also if it takes longer
//    than the request was allowed to.
//  - No client and no save ends the process.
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
		if (signal.aborted) res.writeHead(503).end("try again later");
		else res.writeHead(500).end("something went wrong");
	}
}
