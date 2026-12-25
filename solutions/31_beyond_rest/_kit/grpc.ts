// A gRPC server on a free port of this computer, and a client's way to it.
import { once } from "node:events";
import http2 from "node:http2";
import type { AddressInfo } from "node:net";
import type { ConnectRouter, Transport } from "@connectrpc/connect";
import { connectNodeAdapter, createGrpcTransport, Http2SessionManager } from "@connectrpc/connect-node";

export interface RunningServer {
	/** Give this to `createClient`. It speaks gRPC over HTTP/2 with the server. */
	transport: Transport;
	stop(): Promise<void>;
}

export async function serve(routes: (router: ConnectRouter) => void): Promise<RunningServer> {
	const server = http2.createServer(connectNodeAdapter({ routes }));
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	const sessionManager = new Http2SessionManager(baseUrl);
	return {
		transport: createGrpcTransport({ baseUrl, sessionManager }),
		async stop() {
			sessionManager.abort();
			server.close();
			await once(server, "close");
		},
	};
}
