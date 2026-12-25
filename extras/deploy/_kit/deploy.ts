// Helpers of the tests: a small server of the test, a program that runs on its own, and a limit for waiting.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import type { TestContext } from "node:test";

/** Runs a server on a free port of this computer until the test ends, and returns its address. */
export async function serve(t: TestContext, handle: (req: IncomingMessage, res: ServerResponse) => void): Promise<string> {
	const server = createServer(handle).listen(0, "127.0.0.1");
	t.after(() => {
		server.closeAllConnections();
		server.close();
	});
	await once(server, "listening");
	return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

/** The result of work, or a failure with this message when it takes longer than ten seconds. */
export async function within<T>(work: Promise<T>, message: string): Promise<T> {
	const { promise: late, reject } = Promise.withResolvers<never>();
	const timer = setTimeout(() => reject(new Error(message)), 10_000);
	try {
		return await Promise.race([work, late]);
	} finally {
		clearTimeout(timer);
	}
}

export interface Program {
	/** Everything that it has printed so far. */
	out(): string;
	err(): string;
	/** The first line on stdout, or "" when it ended without one. */
	firstLine: Promise<string>;
	/** Its exit code, or the name of the signal that ended it. */
	ended: Promise<number | string>;
	/** Asks it to stop, as docker stop and Kubernetes do. */
	terminate(): void;
}

/** Runs a file with Node and these variables. If it still runs when the test ends, it is killed. */
export function run(t: TestContext, file: string, variables: Record<string, string>): Program {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env;
	const child = spawn(process.execPath, [file], { env: { ...env, ...variables }, stdio: ["ignore", "pipe", "pipe"] });
	t.after(() => void child.kill("SIGKILL"));
	const { promise: firstLine, resolve: gotLine } = Promise.withResolvers<string>();
	const { promise: ended, resolve: hasEnded } = Promise.withResolvers<number | string>();
	let [out, err] = ["", ""];
	child.stdout.setEncoding("utf8").on("data", (part: string) => {
		out += part;
		if (out.includes("\n")) gotLine(out.slice(0, out.indexOf("\n")));
	});
	child.stderr.setEncoding("utf8").on("data", (part: string) => {
		err += part;
	});
	child.on("close", (code, signal) => {
		gotLine("");
		hasEnded(code ?? signal ?? "");
	});
	return { out: () => out, err: () => err, firstLine, ended, terminate: () => void child.kill("SIGTERM") };
}

/** Why a test that sends SIGTERM cannot run here, or false. */
export const noSignals = process.platform === "win32" && "Windows cannot send SIGTERM";
