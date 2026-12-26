// Wrong: one variable for both, and the report that comes late sets it back
// Caught by: a first report that comes after stop() does not make the service ready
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
	let ready = false;

	const refresh = async (): Promise<void> => {
		try {
			report = await load();
			ready = true;
		} catch {
			// The last report is still better than none.
		}
	};

	return {
		handle(req, res) {
			if (req.url === "/livez") res.end("alive");
			else if (req.url === "/readyz") res.writeHead(ready ? 200 : 503).end();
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
			ready = false;
		},
	};
}
