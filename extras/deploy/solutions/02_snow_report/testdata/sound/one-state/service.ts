// Sound: one word says where the service is in its life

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

type State = "starting" | "ready" | "stopping";

export function createService(load: () => Promise<string>, pause: () => Promise<void>): Service {
	let state: State = "starting";
	let report: string | null = null;
	const answers: Record<string, () => [number, string]> = {
		"/livez": () => [200, state],
		"/readyz": () => [state === "ready" ? 200 : 503, state],
		"/report": () => (report === null ? [503, "not yet"] : [200, report]),
	};
	const isStopping = (): boolean => state === "stopping";
	const service: Service = {
		handle(req, res) {
			const [code, text] = answers[req.url ?? ""]?.() ?? [404, "no such page"];
			res.writeHead(code).end(text);
		},
		async start() {
			if (isStopping()) return;
			await service.refresh();
			if (report !== null) return;
			await pause();
			await service.start();
		},
		async refresh() {
			await load().then(
				(text) => {
					report = text;
					if (!isStopping()) state = "ready";
				},
				() => {},
			);
		},
		stop() {
			state = "stopping";
		},
	};
	return service;
}
