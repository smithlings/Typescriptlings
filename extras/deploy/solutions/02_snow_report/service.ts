// A small service tells skiers how much snow there is. It loads the report when it starts, which can
// take a minute, and keeps it in memory. Three copies of it run at a time. The platform that runs them
// asks each copy two questions, again and again:
//
//	GET /livez     Are you broken for good? If not 200: it kills the copy and starts a new one.
//	GET /readyz    Shall I send skiers to you? If not 200: it sends them to the other copies.
//
// This morning the weather station, where the reports come from, was down for ten minutes. Each copy
// had a good report from an hour ago. All the same, the platform killed all three, and again, and
// again, and nobody saw any report until noon.
//
// The README of the pack (extras/deploy/README.md) says more, in "Alive and ready".
//
// Ask yourself: What gets better when this copy is started again?
//
// Done when: the `Service` from `createService` answers each path at once, without waiting for `load`:
//  - /livez answers 200 for as long as the service can answer at all: also while it starts, while the
//    weather station is down, and while it stops.
//  - /readyz answers 200 from the first report on, until `stop()`, also while a new report is on its way.
//    Before and after that it answers 503, also when a report comes after `stop()`.
//  - /report answers 200 with the last report, and 503 as long as there is none. After `stop()` it still
//    does: skiers keep coming until the platform has asked for /readyz the next time.
//  - `start()` calls `load` until it works, and awaits `pause()` after each failure. Then it resolves. After
//    `stop()` it does not call `load` again, and resolves too.
//  - `refresh()` calls `load` once. If that fails, the last report stays, and `refresh()` resolves all the same.
import type { IncomingMessage, ServerResponse } from "node:http";

export interface Service {
	handle(req: IncomingMessage, res: ServerResponse): void;
	/** Is called once, when the program starts. */
	start(): Promise<void>;
	/** Is called every hour after that. */
	refresh(): Promise<void>;
	/** Is called on SIGTERM. A while later the program ends. */
	stop(): void;
}

/** load asks the weather station for the report. It can take long, and it can fail. A report is never empty. */
export function createService(load: () => Promise<string>, pause: () => Promise<void>): Service {
	let report: string | undefined;
	let stopping = false;

	const refresh = async (): Promise<void> => {
		try {
			report = await load();
		} catch {
			// The last report is still better than none.
		}
	};

	return {
		handle(req, res) {
			if (req.url === "/livez") res.end("alive");
			else if (req.url === "/readyz") res.writeHead(report !== undefined && !stopping ? 200 : 503).end();
			else if (req.url !== "/report") res.writeHead(404).end();
			else if (report === undefined) res.writeHead(503).end("there is no report yet");
			else res.end(report);
		},
		async start() {
			while (report === undefined && !stopping) {
				await refresh();
				if (report === undefined) await pause();
			}
		},
		refresh,
		stop() {
			stopping = true;
		},
	};
}
