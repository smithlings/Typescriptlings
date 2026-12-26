// node:http is what every Node framework is built on. A handler gets the
// request and a response to fill in, and nothing is done for you: no
// routing, no JSON, no 404. Whatever the handler writes is the answer, for
// every path, and a body with no content-type leaves the client guessing.
// You pick the status, set the headers and serialise the body yourself:
//
//	res.writeHead(201, { "content-type": "text/plain" });
//	res.end("created");
//
// Writing one handler by hand shows what a framework saves you from, and
// what it is doing when a response looks wrong.
//
// Done when: `handler` answers GET /health with 200 and a JSON body labelled
// as JSON, and everything else, such as POST /health, with 404 and
// `{ "error": "no route for GET /admin" }`, with the method and the path of
// the request.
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
