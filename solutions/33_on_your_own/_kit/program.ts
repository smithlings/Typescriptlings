// Starts the program of 02_ready_to_run as a process of its own, for its tests.
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type RequestListener } from "node:http";
import { type AddressInfo, connect, type Socket } from "node:net";
import { networkInterfaces, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, afterEach } from "node:test";

/** The version in the copy of the program that the tests start. It is not the one in your folder. */
export const VERSION = "7.0.12";

const tmp = mkdtempSync(join(tmpdir(), "bakery-"));
const started: Program[] = [];
const LEFT_OUT = new Set(["node_modules", "reference", "testdata", "wrong"]);

// A program that goes on would keep its port in the next test, and Windows could not delete its folder.
afterEach(async () => {
	for (const p of started) p.child.kill("SIGKILL");
	await Promise.all(started.map((p) => p.ended));
	started.length = 0;
});
after(() => rmSync(tmp, { recursive: true, force: true, maxRetries: 5 }));

/** A new empty folder. */
export const folder = (): string => mkdtempSync(join(tmp, "folder-"));

export interface Program {
	readonly child: ChildProcess;
	/** The folder in which it was started, empty at first. */
	readonly cwd: string;
	readonly out: { stdout: string; stderr: string };
	/** Resolves with the exit code, or with the name of the signal that ended it. */
	readonly ended: Promise<number | string>;
}

/** Returns a function that starts a copy of the program in dir, with the settings that it gets and no others. */
export function programIn(dir: string): (settings: Record<string, string>) => Program {
	const program = mkdtempSync(join(tmp, "program-"));
	cpSync(dir, program, { recursive: true, filter: (path) => path === dir || !(LEFT_OUT.has(basename(path)) || path.endsWith(".test.ts")) });
	const about: object = JSON.parse(readFileSync(join(program, "package.json"), "utf8"));
	writeFileSync(join(program, "package.json"), JSON.stringify({ ...about, version: VERSION }));

	return (settings) => {
		const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(BAKERY_|npm_|NODE_)/i.test(name)));
		const cwd = folder();
		const child = spawn(process.execPath, [join(program, "main.ts")], {
			cwd,
			env: { ...env, ...settings },
			stdio: ["ignore", "pipe", "pipe"],
		});
		const out = { stdout: "", stderr: "" };
		child.stdout.setEncoding("utf8").on("data", (part: string) => (out.stdout += part));
		child.stderr.setEncoding("utf8").on("data", (part: string) => (out.stderr += part));
		const ended = new Promise<number | string>((resolve) => child.once("close", (code, signal) => resolve(code ?? signal ?? "")));
		const p = { child, cwd, out, ended };
		started.push(p);
		return p;
	};
}

/** Waits until check returns something, and fails with what() after so many ms. */
export async function until<T>(check: () => T | undefined | false, ms: number, what: () => string): Promise<T> {
	const end = Date.now() + ms;
	for (;;) {
		const found = check();
		if (found !== undefined && found !== false) return found;
		if (Date.now() > end) assert.fail(what());
		await pause(10);
	}
}

export const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const printed = ({ out }: Program): string => `stdout: ${out.stdout}\nstderr: ${out.stderr}`;

/** Waits for the end of the program. */
export async function exitCode(p: Program, ms: number): Promise<number | string> {
	const late = Promise.withResolvers<undefined>();
	const timer = setTimeout(() => late.resolve(undefined), ms);
	const code = await Promise.race([p.ended, late.promise]);
	clearTimeout(timer); // or the tests go on until it is over
	return code ?? assert.fail(`the program still runs after ${ms} ms, want it to end\n${printed(p)}`);
}

/** Waits until the program at url accepts no new connections. */
export async function refusesConnections(url: string): Promise<void> {
	const refused = (): Promise<boolean> =>
		new Promise((resolve) => {
			const s = connect(Number(new URL(url).port), "localhost");
			s.once("connect", () => resolve(false)).once("error", () => resolve(true));
			s.once("connect", () => s.destroy());
		});
	const began = Date.now();
	while (!(await refused())) {
		assert.ok(Date.now() - began < 3000, "3 seconds after SIGTERM the program still accepts new connections");
		await pause(20);
	}
}

/** Waits for the first line on stdout and returns the address in it. */
export async function address(p: Program): Promise<string> {
	let ended = false;
	void p.ended.then(() => (ended = true));
	const what = (): string => `want a first line on stdout such as "listening on http://localhost:3000"\n${printed(p)}`;
	await until(() => ended || p.out.stdout.includes("\n"), 20_000, what);
	const url = /^listening on (http:\/\/localhost:[1-9]\d*)\r?\n/.exec(p.out.stdout)?.[1];
	assert.ok(url !== undefined, what());
	return url;
}

/** An address of this computer that a program does not have when it listens on localhost only. */
export function otherAddress(): string | undefined {
	if (process.platform === "linux") return "127.0.0.2"; // all of 127.0.0.0/8 is this computer there
	return Object.values(networkInterfaces())
		.flat()
		.find((a) => a?.family === "IPv4" && !a.internal)?.address;
}

/** A mail service that answers as you say. */
export async function mailService(answer: RequestListener): Promise<string> {
	const server = createServer(answer);
	await new Promise<void>((resolve) => server.listen(0, resolve));
	after(() => {
		server.close();
		server.closeAllConnections();
	});
	return `http://localhost:${(server.address() as AddressInfo).port}/`;
}

/** A new folder for the orders, and settings that work. */
export function working(mail: string): { BAKERY_PORT: string; BAKERY_DATA: string; BAKERY_MAIL: string } {
	return { BAKERY_PORT: "0", BAKERY_DATA: folder(), BAKERY_MAIL: mail };
}

export interface HalfSent {
	readonly socket: Socket;
	/** Sends the rest and returns what the program answers, with status and headers. The connection stays open. */
	finish(): Promise<string>;
}

/**
 * Sends the first half of an order, and returns when the program has begun with it: Node answers
 * "100 Continue" at that moment to a customer who asks for it.
 */
export async function sendHalf(url: string): Promise<HalfSent> {
	const socket = connect(Number(new URL(url).port), "localhost");
	let heard = "";
	let closed = false;
	socket.setEncoding("utf8").on("data", (part) => (heard += part));
	socket.on("error", () => {}).on("close", () => (closed = true));
	after(() => socket.destroy());
	socket.write("POST /orders HTTP/1.1\r\nHost: bakery\r\nExpect: 100-continue\r\nContent-Length: 10\r\n\r\n");
	await until(
		() => heard.includes("\r\n\r\n"),
		10_000,
		() => "the program did not begin with an order",
	);
	socket.write("2 loa");
	heard = "";
	return {
		socket,
		async finish() {
			socket.write("ves ");
			socket.write(".");
			await until(
				() => closed || /\r\n\r\n[\s\S]*\}|^HTTP\/1\.1 [45][\s\S]*\r\n\r\n/.test(heard),
				10_000,
				() => `no answer to an order, only "${heard}"`,
			);
			return heard;
		},
	};
}
