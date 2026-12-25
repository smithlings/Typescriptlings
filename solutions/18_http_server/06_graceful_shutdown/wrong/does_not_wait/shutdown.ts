// Wrong: resolves at once, so the process exits while a request is still running
// Caught by: a request in flight finishes, then the server stops accepting
import type { Server } from "node:http";

export function shutdown(server: Server): Promise<void> {
	server.close();
	return Promise.resolve();
}
