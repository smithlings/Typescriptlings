// node:http is what every Node framework is built on. A handler gets the
// request and a response to fill in, and nothing is done for you: no routing,
// no JSON, no 404. You pick the status, set the content-type, and serialise
// the body yourself:
//
//	res.writeHead(200, { "content-type": "application/json" });
//	res.end(JSON.stringify(body));
//
// Writing one handler by hand shows what a framework saves you from, and
// what it is doing when a response looks wrong.
//
// TODO:
//  1. Answer GET /health with 200 and a JSON body, with its content-type.
//  2. Answer every other path with 404 and a JSON error.
import type { IncomingMessage, ServerResponse } from "node:http";

function sendJSON(res: ServerResponse, status: number, body: unknown): void {
	res.writeHead(status, { "content-type": "application/json" });
	res.end(JSON.stringify(body));
}

export function handler(req: IncomingMessage, res: ServerResponse): void {
	if (req.method === "GET" && req.url === "/health") {
		sendJSON(res, 200, { status: "ok" });
		return;
	}
	sendJSON(res, 404, { error: `no route for ${req.method} ${req.url}` });
}
