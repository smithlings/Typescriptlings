// Wrong: ignores the method, and the 404 always says the same thing
// Caught by: a 404 names the method and the path that were asked for
import type { IncomingMessage, ServerResponse } from "node:http";

function sendJSON(res: ServerResponse, status: number, body: unknown): void {
	res.writeHead(status, { "content-type": "application/json" });
	res.end(JSON.stringify(body));
}

export function handler(req: IncomingMessage, res: ServerResponse): void {
	if (req.url === "/health") {
		sendJSON(res, 200, { status: "ok" });
		return;
	}
	sendJSON(res, 404, { error: "no route for GET /admin" });
}
