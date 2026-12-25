import type { EventEmitter } from "node:events";

function countPages(printer: EventEmitter): { pages: number } {
	const status = { pages: 0 };
	printer.on("page", () => {
		status.pages++;
	});
	return status;
}

export { countPages };
