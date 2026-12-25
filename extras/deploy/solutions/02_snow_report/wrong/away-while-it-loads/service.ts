// Wrong: is not ready during each refresh, and all copies refresh every hour
// Caught by: while a new report is on its way, the service stays ready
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
	let loading = false;

	const refresh = async (): Promise<void> => {
		loading = true;
		try {
			report = await load();
		} catch {
			// The last report is still better than none.
		}
		loading = false;
	};

	return {
		handle(req, res) {
			if (req.url === "/livez") res.end("alive");
			else if (req.url === "/readyz") res.writeHead(report !== undefined && !loading && !stopping ? 200 : 503).end();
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
