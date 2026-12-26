import { createReadStream } from "node:fs";
import type { ServerResponse } from "node:http";

function download(folder: string, day: string, res: ServerResponse): void {
	res.setHeader("Content-Type", "text/csv");
	createReadStream(`${folder}/${day}.csv`).pipe(res);
}

export { download };
