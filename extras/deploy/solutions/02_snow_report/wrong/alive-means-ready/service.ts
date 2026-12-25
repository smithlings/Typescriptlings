// Wrong: a copy that still loads is killed before it is ready, again and again
// Caught by: while the first report is on its way, the service is alive and not ready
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
			if (req.url === "/livez") res.writeHead(report === undefined ? 503 : 200).end();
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
