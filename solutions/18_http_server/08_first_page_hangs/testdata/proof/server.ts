// Runs in a worker, so that the test can watch from outside, as a proxy does.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { parentPort, workerData } from "node:worker_threads";

const gate = new Int32Array(workerData as SharedArrayBuffer);

const server = createServer((req, res) => {
	const start = performance.now();
	if (req.url === "/calendar.ics") {
		// Stands in for the long calculation: the thread is held until the test lets go.
		parentPort!.postMessage({ entered: true });
		Atomics.wait(gate, 0, 0);
	}
	res.end("ok");
	parentPort!.postMessage({ url: req.url, ownMs: performance.now() - start });
});
server.listen(0, "127.0.0.1", () => parentPort!.postMessage({ port: (server.address() as AddressInfo).port }));
