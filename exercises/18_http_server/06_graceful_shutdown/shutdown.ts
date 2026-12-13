// I AM NOT DONE

// When a deploy replaces your process, it sends SIGTERM and waits a while
// before SIGKILL. Use that time: stop accepting new connections, let the
// requests already in flight finish, then exit.
//
//	process.on("SIGTERM", () => void shutdown(server).then(() => process.exit(0)));
//
// server.close() stops accepting and calls back once every connection has
// ended. closeIdleConnections() drops keep-alive sockets that are not in the
// middle of a request. closeAllConnections() also cuts the ones that are,
// so a user's checkout fails halfway: keep it for a second, forced stage
// after a deadline.
//
// TODO:
//  1. Let in-flight requests finish: close idle connections only.
import type { Server } from "node:http";

export function shutdown(server: Server): Promise<void> {
	return new Promise((resolve, reject) => {
		server.close((err) => (err ? reject(err) : resolve()));
		server.closeAllConnections();
	});
}
