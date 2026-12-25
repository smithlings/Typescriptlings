// Finds out where a program hangs: node --import <this file> x.test.ts prints one line `at <file>:<line>` and ends.
// A loop that never ends lets nothing else run in its thread, so a second thread stops it with the debugger.
import { realpathSync, writeSync } from "node:fs";
import { type Debugger, Session } from "node:inspector";
import { basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isMainThread, Worker } from "node:worker_threads";

/** Long enough to start, and to get into the loop. */
const AFTER = 3000;

if (isMainThread) {
	new Worker(new URL(import.meta.url), { execArgv: [], argv: process.argv.slice(1) }).unref();
} else {
	// The debugger names files without the links on the way to them.
	const dir = realpathSync(dirname(process.argv[2]!));
	const session = new Session();
	setTimeout(() => {
		session.connectToMainThread();
		const urls = new Map<string, string>();
		session.on("Debugger.scriptParsed", ({ params }: { params: Debugger.ScriptParsedEventDataType }) => {
			urls.set(params.scriptId, params.url);
		});
		session.on("Debugger.paused", ({ params }: { params: Debugger.PausedEventDataType }) => {
			for (const { location } of params.callFrames) {
				const url = urls.get(location.scriptId) ?? "";
				if (!url.startsWith("file:") || dirname(fileURLToPath(url)) !== dir || url.endsWith(".test.ts")) continue;
				writeSync(1, `at ${basename(fileURLToPath(url))}:${location.lineNumber + 1}\n`);
				break;
			}
			process.kill(process.pid, "SIGKILL");
		});
		setInterval(() => {}, 1000); // an open session does not keep this thread alive
		session.post("Debugger.enable");
		session.post("Debugger.pause");
	}, AFTER);
}
