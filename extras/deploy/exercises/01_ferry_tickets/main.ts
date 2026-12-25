// This file is finished. The task is in config.ts.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type Config, ConfigError, loadConfig } from "./config.ts";

function start({ port }: Config): void {
	const server = createServer((_req, res) => void res.end("one ticket, please"));
	server.listen(port, () => console.log(`listening on port ${(server.address() as AddressInfo).port}`));
}

try {
	start(loadConfig(process.env));
} catch (err) {
	if (!(err instanceof ConfigError)) throw err;
	console.error("The program cannot start:");
	for (const problem of err.problems) console.error(`  ${problem}`);
	process.exitCode = 1;
}
