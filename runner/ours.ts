// Nothing of the pack postgres is stopped or deleted unless it is proven to be ours at
// that moment. A port, a file and a process number prove nothing: each of them can
// belong to somebody else by now.
import { randomBytes } from "node:crypto";
import { existsSync, globSync, lstatSync, readFileSync, realpathSync, statSync } from "node:fs";
import { connect } from "node:net";
import { basename, join } from "node:path";
import { command, exe, inPosix, line } from "./command.ts";
import { linkOnTheWay, rmNow, writeNow } from "./files.ts";
import { packState, setupCommand } from "./pack.ts";
import { inRepo } from "./paths.ts";
import { lines } from "./text.ts";
import { Advice } from "./walk.ts";

/** What setup made. The tests read the file too (_kit/server.ts in the pack), so its names are part of the behaviour. */
export interface Server {
	way: "programs" | "container";
	port: number;
	user: string;
	password: string;
	/** The folder with initdb, pg_ctl and psql. */
	programs?: string;
	/** docker or podman. */
	tool?: string;
	/** The name of the container. */
	container?: string;
}

export const STATE = packState("postgres");
export const FOLDER = join(STATE, "server");
export const DATA = join(FOLDER, "data");
const PID_FILE = join(DATA, "postmaster.pid");

/** The labels of our container. The folder keeps a copy of the repo apart from the original, which has the same server.json. */
export const PACK_LABEL = "typescriptlings.pack=postgres";
export const folderLabel = (): string => `typescriptlings.folder=${inPosix(existsSync(STATE) ? realpathSync(STATE) : STATE)}`;

/** Follows links. A folder that is not there is not the same as any. */
export function sameFolder(a: string, b: string): boolean {
	try {
		const [x, y] = [statSync(a, { bigint: true }), statSync(b, { bigint: true })];
		return x.dev === y.dev && x.ino === y.ino;
	} catch {
		return false;
	}
}

/**
 * Whether a Postgres server is ready at port. It asks for encryption, which a
 * server answers with one letter before any login. An open port is not enough:
 * the one of a container opens before the server does.
 */
export function answers(port: number): Promise<boolean> {
	return new Promise((resolve) => {
		const socket = connect(port, "127.0.0.1", () => socket.write(Buffer.from([0, 0, 0, 8, 4, 210, 22, 47])));
		const end = (ok: boolean): void => {
			socket.destroy();
			resolve(ok);
		};
		socket.setTimeout(2000, () => end(false));
		socket.on("data", (data) => end(data[0] === 0x53 || data[0] === 0x4e)); // S or N
		for (const event of ["error", "close"]) socket.on(event, () => end(false));
	});
}

const NOT_RUNNING = "it is not running";

/** Undefined when the server at our port is the one that setup made for this folder, and otherwise what is there. */
export async function whyNotOurs(s: Server): Promise<string | undefined> {
	if (s.way === "container") {
		const { state, problem } = await ourContainer(s);
		return problem ?? (state === "running" && (await answers(s.port)) ? undefined : NOT_RUNNING);
	}
	if (!(await answers(s.port))) return NOT_RUNNING;
	const { out, problem } = await psql(s, "SHOW data_directory;\n"); // only for the message
	if (problem !== undefined) return problem;
	if (await seesOurFolder(s)) return undefined;
	return `${NOT_RUNNING}. The server on port ${s.port} uses another folder, ${out.replace(/[\r\n]+$/, "")}, so it is left alone`;
}

/**
 * Makes an empty file with a random name in our data folder and asks the server whether it
 * is there. The path in data_directory proves nothing: after a rename the server goes on
 * naming the old one, and a copy can be there by now.
 */
async function seesOurFolder(s: Server): Promise<boolean> {
	const name = `typescriptlings-${randomBytes(12).toString("hex")}`;
	const file = join(DATA, name);
	try {
		writeNow(file, "", { mode: 0o600 });
	} catch {
		return false;
	}
	try {
		return (await psql(s, `SELECT (pg_stat_file('${name}', true)).size IS NOT NULL;\n`)).out.trim() === "t";
	} finally {
		rmNow(file);
	}
}

/** Runs a script with our password, so an answer shows that the server knows it. */
async function psql(s: Server, input: string): Promise<{ out: string; problem?: string }> {
	const program = exe(s.programs!, "psql");
	if (!existsSync(program))
		return { out: "", problem: `${inPosix(program)} is missing, and without it nobody can tell whose server is on port ${s.port}` };
	const args = ["-X", "-A", "-t", "-w", "-v", "ON_ERROR_STOP=1", "-h", "127.0.0.1", "-p", String(s.port), "-U", s.user, "-d", "postgres"];
	const env = { PGPASSWORD: s.password, PGSSLMODE: "disable", PGCONNECT_TIMEOUT: "5" };
	try {
		return { out: await command(program, args, { env, input }) };
	} catch {
		return { out: "", problem: `${NOT_RUNNING}. The server on port ${s.port} does not take our password, so it is left alone` };
	}
}

/** What a server writes into postmaster.pid in its folder, or undefined when there is no such file. */
function readPidFile(path = PID_FILE): { process: number; folder: string; started: number } | undefined {
	if (!existsSync(path)) return undefined;
	let text = "";
	try {
		text = readFileSync(path, "utf8");
	} catch {
		// It is there, so a server may be too.
	}
	const [process = "", folder = "", started = ""] = lines(text);
	return { process: Number.parseInt(process, 10) || 0, folder, started: Number(started) };
}

/**
 * Whether pg_ctl would stop our server and nothing else. pg_ctl sends a signal to the
 * number in postmaster.pid, so this has to be the number of the server that has
 * just taken our password.
 */
export async function canStop(s: Server): Promise<boolean> {
	if ((await whyNotOurs(s)) !== undefined) return false;
	const file = readPidFile();
	if (file === undefined || file.process <= 0) return false;
	if (process.platform === "win32") {
		// There is no ps. Untested.
		const { out, problem } = await psql(s, "SELECT floor(extract(epoch FROM pg_postmaster_start_time()));\n");
		const began = Number(out);
		return problem === undefined && began >= file.started && began <= file.started + 5 && isPostgres(await programOf(file.process));
	}
	// The process that answers a login is a child of the server.
	const script =
		'SELECT pg_backend_pid() AS backend \\gset\n\\setenv TYPESCRIPTLINGS_BACKEND :backend\n\\! ps -o ppid= -p "$TYPESCRIPTLINGS_BACKEND"\n';
	const { out, problem } = await psql(s, script);
	return problem === undefined && /^\s*\d+\s*$/.test(out) && Number(out) === file.process;
}

/** The name of a running process, "" when there is none, and "?" when nobody can tell. */
async function programOf(process_: number): Promise<string> {
	const number = String(process_);
	try {
		if (process.platform === "win32") {
			const out = await command("tasklist", ["/FI", `PID eq ${number}`, "/FO", "CSV", "/NH"]);
			return new RegExp(`^"([^"]+)","${number}"`).exec(out.trim())?.[1] ?? "";
		}
		return basename((await command("ps", ["-o", "comm=", "-p", number])).trim()) || "?";
	} catch (err) {
		// ps ends with 1 and no text when there is no such process.
		return err instanceof Error && /^ps: exit code 1\n$/.test(err.message) ? "" : "?";
	}
}

const isPostgres = (program: string): boolean => /^(postgres|postmaster)/.test(program);

/** Whether something has the name of our folder, also a link that leads nowhere. */
export const folderIsThere = (): boolean => lstatSync(FOLDER, { throwIfNoEntry: false }) !== undefined;

/** Throws when a link leads to our databases. Whatever is there belongs to somebody else. stop is the command for the server there. */
export function assertNoLink(stop?: string): void {
	const link = linkOnTheWay(DATA);
	if (link !== undefined)
		throw new Advice(
			`${inRepo(link)} is a link, and setup makes a folder there. It is left alone, and so is the server there. ${stop === undefined ? "Delete" : `If that server runs, stop it first:\n  ${stop}\nThen delete`} the link yourself`,
		);
}

/** Throws unless no server can be running on our folder. A server that is ours has been stopped before this. */
export async function assertFolderFree(): Promise<void> {
	assertNoLink();
	const file = readPidFile();
	if (file === undefined) return;
	if (file.process > 0) {
		// A copied folder brings the file of the server that runs on the original, and the
		// original has the same one. After a rename there is nothing at the old path.
		const original = file.folder === "" ? undefined : readPidFile(join(file.folder, "postmaster.pid"));
		if (original?.process === file.process && !sameFolder(file.folder, DATA)) return;
		const program = await programOf(file.process);
		if (program !== "?" && !isPostgres(program)) return;
	}
	throw new Advice(`a Postgres server may be running on ${inRepo(FOLDER)}, and nothing proves that it is the
one of this pack. So nothing was stopped or deleted. Delete this file yourself:
  ${process.platform === "win32" ? `del ${inRepo(PID_FILE).replaceAll("/", "\\")}` : line("rm", [inRepo(PID_FILE)])}
No other program notices. Only a server on this very folder misses it, and ends by itself
within two minutes. Then run this again`);
}

/** The port of the server that has written postmaster.pid in our folder, or 0. */
export function portInPidFile(): number {
	try {
		return Number(lines(readFileSync(PID_FILE, "utf8"))[3]) || 0;
	} catch {
		return 0;
	}
}

/** Why Postgres refuses to start when its old postmaster.pid has the number of a process that runs. */
export async function numberInUse(): Promise<Advice | undefined> {
	const file = readPidFile();
	if (file === undefined || file.process <= 0) return undefined;
	const program = await programOf(file.process);
	if (program === "") return undefined;
	return new Advice(
		`Postgres does not start, because an old postmaster.pid in ${inRepo(DATA)} has the number ${file.process}, and a running program (${program}) has this number now. That program is left alone. If it is the server of this pack and it hangs, wait and run this again. Otherwise start over with: ${setupCommand("postgres")} --remove`,
	);
}

/** Our container has the name from server.json and both labels. problem says when the one with this name is not ours. */
export async function ourContainer(
	s: Pick<Server, "tool" | "container">,
): Promise<{ state: "none" | "running" | "stopped"; problem?: string }> {
	if (s.container === undefined) return { state: "none" };
	const format = `{{.State.Running}} typescriptlings.pack={{index .Config.Labels "typescriptlings.pack"}} typescriptlings.folder={{index .Config.Labels "typescriptlings.folder"}}`;
	const out = await command(s.tool!, ["container", "inspect", "--format", format, s.container]).catch(() => undefined);
	if (out === undefined) {
		await command(s.tool!, ["info"]).catch(() => {
			throw new Advice(
				`${s.tool} does not work now, so nobody can look at the container ${s.container}. Nothing was stopped or deleted. Start ${s.tool} and run this again`,
			);
		});
		return { state: "none" };
	}
	const [state, ...labels] = out.trim().split(" ");
	if (labels.join(" ") !== `${PACK_LABEL} ${folderLabel()}`)
		return { state: "none", problem: `the container ${s.container} does not have the labels of this folder, so it is left alone` };
	return { state: state === "true" ? "running" : "stopped" };
}

/** The folders of setups that were killed. Each setup makes one with a name of its own and renames it when it is complete. */
export const unfinished = (): string[] => globSync("unfinished-*", { cwd: STATE }).map((name) => join(STATE, name));
