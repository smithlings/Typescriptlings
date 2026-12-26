// I AM NOT DONE

// When a deploy replaces your process, it sends SIGTERM, which asks the
// process to stop. A while later it sends SIGKILL, which ends the process at
// once. Use the time between: stop accepting new connections, let the
// requests already in flight finish, then exit. Cutting them instead means
// a user's checkout fails halfway through, during every deploy.
//
//	process.on("SIGTERM", () => void shutdown(server).then(() => process.exit(0)));
//
// server.close() stops accepting and calls back once every connection has
// ended. An http.Server has two more methods for letting go of connections,
// and they differ in which connections they end; read their docs before you
// pick one.
//
// Done when: `shutdown` lets a request in flight finish, then resolves once
// the server no longer accepts connections.
import type { Server } from "node:http";

export function shutdown(server: Server): Promise<void> {
	return new Promise((resolve, reject) => {
		server.close((err) => (err ? reject(err) : resolve()));
		server.closeAllConnections();
	});
}
