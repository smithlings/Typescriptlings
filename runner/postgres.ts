// The pack postgres runs against a server of its own: its own folder or container,
// port, user and password. Nothing here looks for a database that is on the computer
// already, and no command names one. ours.ts proves what is ours.
import { randomBytes } from "node:crypto";
import { existsSync, globSync, readFileSync } from "node:fs";
import { realpath } from "node:fs/promises";
import { createServer } from "node:net";
import { delimiter, dirname, join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { type CommandOptions, command, exe, inPosix, line } from "./command.ts";
import { appendFile, mkdir, own, rename, rm, writeFile } from "./files.ts";
import { installStep, isInstalled, modulesOf, realTest, removeEmptyState } from "./npm.ts";
import {
	assertFolderFree,
	assertNoLink,
	canStop,
	DATA,
	FOLDER,
	folderIsThere,
	folderLabel,
	numberInUse,
	ourContainer,
	PACK_LABEL,
	portInPidFile,
	type Server,
	STATE,
	unfinished,
	whyNotOurs,
} from "./ours.ts";
import { isOn, onFile, type Pack, setupCommand } from "./pack.ts";
import { inRepo } from "./paths.ts";
import { Advice, type Step, Stopped, type Walk } from "./walk.ts";

const OLDEST = 15;
const FIRST_PORT = 54429; // far from 5432, where a database of the learner may be, and from 54329, where the Go course begins
const IMAGE = "docker.io/library/postgres:17-alpine"; // Podman asks for the registry
const USER = "typescriptlings";
const DOWNLOAD = "https://www.postgresql.org/download/";

export const postgres: Pack = {
	name: "postgres",
	teaches: "moving from SQLite, transactions at the same time, changing a busy table, slow queries",
	needs: "the Postgres programs (15 or later) or Docker or Podman, and about 100 MB of disk",
	download: "less than 1 MB for the driver. If you do not have the Postgres programs: about 20 MB with apt, or 120 MB as a container image",
	setup,
	remove,
	missing,
	tidy: shortenErrors,
};

/** The error of a server has 18 properties, and node prints them all, most of them undefined. */
export function shortenErrors(output: string): string {
	return output.replace(/\n( +)length: \d+,\n(?:\1.*\n)*?\1routine: .*(?=\n)/g, (all) =>
		all.replace(/\n +(?:(?:length|severity|position|file|line|routine): .*|\w+: undefined,)(?=\n|$)/g, ""),
	);
}

/** A server that may still lack its port and password. */
type Plan = Pick<Server, "way" | "programs" | "tool"> & Partial<Server>;

const LOG = join(FOLDER, "log.txt");

const read = (path: string): string => {
	try {
		return readFileSync(path, "utf8");
	} catch {
		return "";
	}
};

/** What server.json in a folder says, or undefined when it cannot be used. */
export function loadServer(folder = FOLDER): Server | undefined {
	try {
		const s = JSON.parse(read(join(folder, "server.json"))) as Partial<Server> | null;
		const texts =
			s?.way === "programs" ? [s.programs] : s?.way === "container" && /^(docker|podman)$/.test(s.tool ?? "") ? [s.container] : [undefined];
		const whole = [s?.user, s?.password, ...texts].every((t) => typeof t === "string" && t !== "");
		return whole && Number.isInteger(s?.port) && s!.port! > 0 ? (s as Server) : undefined;
	} catch {
		return undefined;
	}
}

/** Writes the file under another name first, so that a stop halfway leaves the old one or the new one. */
export async function saveServer(s: Server, folder = FOLDER): Promise<void> {
	await mkdir(folder, { recursive: true, mode: 0o700 });
	const file = join(folder, "server.json");
	// It holds the password.
	await writeFile(`${file}.new`, `${JSON.stringify(s, null, "\t")}\n`, { mode: 0o600 });
	await rename(`${file}.new`, file);
}

async function missing(): Promise<string | undefined> {
	const s = loadServer();
	const what = "the Postgres server of this pack, which is not";
	if (s === undefined) return `${what} set up. Set it up with: ${setupCommand("postgres")}`;
	if (!hasDriver()) return `the driver pg, which is not installed. Install it with: ${setupCommand("postgres")}`;
	return (await whyNotOurs(s)) === undefined ? undefined : `${what} running. Start it with: ${setupCommand("postgres")}`;
}

const works = (program: string, args: string[], options?: CommandOptions): Promise<boolean> =>
	command(program, args, options).then(
		() => true,
		() => false,
	);

/** Where installers put the Postgres programs. On Debian they are not on the PATH. */
const PLACES = [
	"/usr/lib/postgresql/*/bin",
	"/usr/pgsql-*/bin",
	"/opt/homebrew/opt/postgresql@*/bin",
	"/usr/local/opt/postgresql@*/bin",
	"/Applications/Postgres.app/Contents/Versions/*/bin",
	"C:/Program Files/PostgreSQL/*/bin",
];

interface Programs {
	dir: string;
	/** Such as 17.11. */
	version: string;
	major: number;
}

/** The newest Postgres programs, or those of one major version: a server cannot use the folder of another one. */
export async function findPrograms(major?: number, places = PLACES): Promise<{ best?: Programs; unfit: string[] }> {
	const onPath = (process.env.PATH ?? "").split(delimiter).filter((dir) => dir !== "");
	const all = [...onPath, ...globSync(places)].filter((dir) => existsSync(exe(dir, "initdb")));
	// A link in /usr/bin leads to the folder that has pg_ctl and postgres too. One folder can have two
	// names, as with /var and /private/var on a Mac, and it counts once.
	const dirs = new Set(await Promise.all(all.map(async (dir) => dirname(await realpath(exe(dir, "initdb"))))));
	let best: Programs | undefined;
	const unfit: string[] = [];
	for (const dir of dirs) {
		if (!existsSync(exe(dir, "pg_ctl"))) continue;
		const out = await command(exe(dir, "postgres"), ["--version"]).catch(() => ""); // postgres (PostgreSQL) 17.11 (Debian ...)
		const m = /^\S+ \S+ ((\d+)\.[\d.]+)/.exec(out); // a beta such as 18beta1 does not match
		if (m === null) continue;
		const found = { dir, version: m[1]!, major: Number(m[2]) };
		const what = `Postgres ${found.version} is in ${inPosix(dir)}`;
		if (found.major < OLDEST) unfit.push(`${what}, and the pack needs version ${OLDEST} or later`);
		else if (major !== undefined && found.major !== major) unfit.push(`${what}, and the folder of the server needs version ${major}`);
		else if (!existsSync(exe(dir, "psql"))) unfit.push(`${what}, but psql is not, and the pack needs it`);
		else if (best === undefined || found.major > best.major) best = found;
	}
	return { best, unfit };
}

/** docker or podman when it works for this user, and otherwise why not. */
export async function findTool(): Promise<{ tool?: string; problem?: string }> {
	let problem: string | undefined;
	for (const tool of ["docker", "podman"]) {
		const error = await command(tool, ["info"]).then(
			() => undefined,
			(err: NodeJS.ErrnoException) => err,
		);
		if (error === undefined) return { tool };
		if (error.code !== "ENOENT") problem = `${tool} is here, but "${tool} info" fails, so it cannot be used`;
	}
	return { problem };
}

/** For the learner to run. The runner never does. */
function howToInstall(): string {
	if (process.platform === "darwin") return "brew install postgresql@17";
	if (process.platform === "win32") return "winget install PostgreSQL.PostgreSQL.17";
	return "sudo apt install postgresql       (Debian, Ubuntu)\nsudo dnf install postgresql-server (Fedora)";
}

const WHY = `The exercises need a real Postgres server. typescriptlings starts one with its own folder,
port and password. For that it needs the Postgres programs, or a container with them.`;

async function setup(w: Walk): Promise<void> {
	w.of = 5;
	const made = loadServer();
	assertNoLink(stopText(made));
	const plan = await choose(w, made);
	const why = `The exercises talk to Postgres through pg, the usual driver, also called node-postgres. It\ngoes into ${inRepo(MODULES)}, with its types. No script of a package runs.`;
	await w.step(installStep("postgres", "the driver", why, w.signal));
	const server = plan.way === "container" ? await containerSteps(w, plan) : await programSteps(w, plan);

	await realTest(w, "postgres", "Two connections work in a database of the server, and what they make is removed again.");
	w.say("\nThe server runs until you stop it or restart the computer. Setup starts it again.");
	w.say(`To stop it while it runs: ${line(...stopCommand(server))}`);
}

/** Step 1: programs or a container. It changes nothing. */
export async function choose(w: Walk, made: Server | undefined, places = PLACES): Promise<Plan> {
	w.heading("the Postgres programs, or a container", WHY);
	if (made?.way === "container") {
		w.say(`  Check:   set up earlier with ${made.tool}`);
		return made;
	}
	if (made !== undefined) {
		const major = Number(read(join(DATA, "PG_VERSION")));
		if (!(major > 0)) throw startOver(new Error(`${inRepo(DATA)} is broken: it has no PG_VERSION`));
		const { best: found, unfit } = await findPrograms(major);
		if (found === undefined) {
			for (const what of unfit) w.say(`  Check:   ${what}`);
			throw new Advice(
				`the folder of the server was made with Postgres ${major}, and its programs are not here. Install them again, or start over with: ${setupCommand("postgres")} --remove`,
			);
		}
		w.say(`  Check:   Postgres ${found.version} is in ${inPosix(found.dir)}`);
		return { ...made, programs: found.dir };
	}
	for (;;) {
		const { best, unfit } = await findPrograms(undefined, places);
		let programs = best;
		if (programs !== undefined && process.geteuid?.() === 0) {
			w.say(`  Check:   Postgres ${programs.version} is here, but it refuses to run as root. Use an ordinary user, or a container.`);
			programs = undefined;
		}
		const { tool, problem } = await findTool();
		if (programs !== undefined) w.say(`  Check:   Postgres ${programs.version} is in ${inPosix(programs.dir)}`);
		if (tool !== undefined) {
			w.say(`  Check:   ${tool} works. The way with a container is untested: nobody has run it for`);
			w.say("           typescriptlings yet, so choose the programs if you have both.");
		}
		const byPrograms: Plan = { way: "programs", programs: programs?.dir };
		const byContainer: Plan = { way: "container", tool };
		while (programs !== undefined && tool !== undefined) {
			const answer = await w.ask("  Which one? 1 for the programs, 2 for the container, no to stop: ");
			if (answer === "1") return byPrograms;
			if (answer === "2") return byContainer;
			if (answer === "no" || answer === "n") throw new Stopped();
		}
		if (programs !== undefined) return byPrograms;
		if (tool !== undefined) {
			await w.yes("  Use the container?");
			return byContainer;
		}
		for (const what of unfit) w.say(`  Check:   ${what}`);
		w.say(`  Check:   no Postgres programs from version ${OLDEST} on, and no Docker or Podman that works`);
		if (problem !== undefined) w.say(`           (${problem})`);
		w.say(`  Command: ${howToInstall().replaceAll("\n", "\n           ")}`);
		w.say(`           These install the version of your system. If it is older than ${OLDEST}, there are newer`);
		w.say(`           ones at ${DOWNLOAD}`);
		w.say("  This one is for you: typescriptlings does not install programs on your system. Run it");
		w.say("  in another window, or install Docker or Podman. On Debian and Ubuntu it also starts a");
		w.say("  database of the system, on port 5432. The exercises do not use that one.");
		await w.yes("  Is it installed, and shall I look again?");
	}
}

const MODULES = modulesOf("postgres");

export const hasDriver = (): boolean => isInstalled("postgres");

/** The folder that a new one would replace, because its server.json cannot be read. */
const damaged = (): string | undefined => (folderIsThere() && loadServer() === undefined ? inRepo(FOLDER) : undefined);

/**
 * Fills a folder under a name that no other setup has, and gives it its real name when it
 * is complete. So two setups at once do not disturb each other, and a folder with the
 * real name is never half done.
 */
export async function newFolder(temporary: string, signal: AbortSignal, fill: () => Promise<void>): Promise<void> {
	const old = `${temporary}-old`;
	try {
		await mkdir(temporary, { recursive: true, mode: 0o700 });
		await fill();
		if (signal.aborted) throw new Stopped();
		if (loadServer() !== undefined) return; // another setup was faster, and its folder is as good
		if (folderIsThere()) {
			await assertFolderFree();
			// Moved away first, because another setup may have put a good one there since.
			await rename(FOLDER, old);
			if (loadServer(old) !== undefined) return await rename(old, FOLDER);
		}
		await rename(temporary, FOLDER).catch((err: unknown) => {
			if (loadServer() === undefined) throw err;
		});
	} finally {
		for (const dir of [temporary, old]) await rm(dir, { recursive: true, force: true });
	}
}

/** For a server whose data nobody needs, and for no other. */
const SPARE_THE_DISK = {
	fsync: "off",
	synchronous_commit: "off",
	full_page_writes: "off",
	wal_level: "minimal",
	max_wal_senders: "0",
	wal_init_zero: "off",
	max_wal_size: "64MB",
	min_wal_size: "32MB",
	checkpoint_timeout: "30min",
	autovacuum: "off",
};

const SETTINGS = `
# Added by typescriptlings. Only programs on this computer can connect, and there is no
# socket.
listen_addresses = '127.0.0.1'
unix_socket_directories = ''

# NEVER do this with data that you need. After a power cut or a crash of the
# computer the databases can be broken for good. Here they are only for tests, and
# this way the server writes much less to the disk.
${Object.entries(SPARE_THE_DISK)
	.map(([name, value]) => `${name} = ${value}`)
	.join("\n")}
`;

const newPassword = (): string => randomBytes(20).toString("hex");

const status = async (s: Server): ReturnType<Step["check"]> => {
	const why = await whyNotOurs(s);
	return why === undefined ? { found: `it answers on port ${s.port}`, ok: true } : { found: why, ok: false };
};

async function programSteps(w: Walk, plan: Plan): Promise<Server> {
	const programs = plan.programs!;
	const temporary = join(STATE, `unfinished-${randomBytes(4).toString("hex")}`);
	const [data, passwordFile] = [join(temporary, "data"), join(temporary, "password")];
	const initdb = exe(programs, "initdb");
	const initArgs = ["-D", inRepo(data), `--username=${USER}`, `--pwfile=${inRepo(passwordFile)}`];
	initArgs.push("--auth=scram-sha-256", "--encoding=UTF8", "--locale=C", "--no-sync");
	if (damaged() !== undefined) await assertFolderFree();
	await w.step({
		title: "a folder for the server",
		why: "A server keeps its databases in a folder. This one is only for the exercises, about\n40 MB, inside .typescriptlings, which git ignores. It does not touch a database that you have. The\nserver is set to write little to the disk, which is right only for data that nobody needs.",
		async check() {
			if (loadServer() !== undefined) return { found: `${inRepo(FOLDER)} is there`, ok: true };
			const bad = damaged();
			return { found: bad === undefined ? "there is none yet" : `${bad} is there, but its server.json cannot be read`, ok: false };
		},
		deletes: damaged(),
		first: "typescriptlings writes a new password into the file that --pwfile names.",
		command: `${line(initdb, initArgs)}\nThen the folder gets the name server.`,
		run: () =>
			newFolder(temporary, w.signal, async () => {
				const server: Server = { way: "programs", port: await freePort(), user: USER, password: newPassword(), programs };
				await writeFile(passwordFile, `${server.password}\n`, { mode: 0o600 });
				await command(initdb, initArgs, { signal: w.signal });
				await rm(passwordFile);
				await appendFile(join(data, "postgresql.conf"), SETTINGS);
				await saveServer(server, temporary);
			}),
	});
	const server = { ...loadServer()!, programs }; // maybe that of another setup
	for (;;) {
		try {
			await w.step(await startStep(w, server));
			await saveServer(server); // the programs may be in another place now
			return server;
		} catch (err) {
			if (!(err instanceof Error && err.cause instanceof PortTaken)) throw err;
			w.say(`  Port ${server.port} was taken in the meantime. Once more, with another one.`);
			w.again();
		}
	}
}

class PortTaken extends Error {}

/** For a start that would fail in the same way each time, such as after a power cut. */
const startOver = (err: unknown, more = ""): Advice =>
	new Advice(
		`${err instanceof Error ? err.message : err}${more}\nThe databases hold nothing that you need. To start over: ${setupCommand("postgres")} --remove`,
		{ cause: err },
	);

/** The step that starts server. It gets another port first when somebody else has taken its own. */
async function startStep(w: Walk, server: Server): Promise<Step> {
	if ((await whyNotOurs(server)) !== undefined && !(await isFree(server.port))) server.port = await freePort();
	const pgCtl = exe(server.programs!, "pg_ctl");
	const args = ["-D", inRepo(DATA), "-l", inRepo(LOG), "-o", `-p ${server.port}`, "-w", "start"];
	return {
		title: "the server",
		why: `The exercises connect to it. It listens on port ${server.port}, for this computer only. It does\nnot start with the computer.`,
		check: () => status(server),
		command: line(pgCtl, args),
		async run() {
			own(DATA);
			own(LOG);
			try {
				await command(pgCtl, args, { signal: w.signal });
			} catch (err) {
				// --remove needs the port of a server that starts slowly. A port on which none has started
				// must not be saved, because our server may still be on the old one and only hang.
				if (portInPidFile() === server.port) await saveServer(server);
				if (w.signal.aborted) throw err;
				if ((await whyNotOurs(server)) === undefined) return; // another setup was faster
				const blocked = await numberInUse();
				if (blocked !== undefined) throw blocked;
				if (!(await isFree(server.port))) throw new PortTaken();
				throw startOver(err, `\nThe log of the server is ${inRepo(LOG)}`);
			}
		},
	};
}

export async function containerSteps(w: Walk, plan: Plan): Promise<Server> {
	const tool = plan.tool!;
	await w.step({
		title: "the image",
		why: "The container is made from the official image of Postgres, about 120 MB to download.",
		check: async () =>
			(await works(tool, ["image", "inspect", IMAGE]))
				? { found: `${IMAGE} is here`, ok: true }
				: { found: `${IMAGE} is not here`, ok: false },
		command: line(tool, ["pull", IMAGE]),
		run: async () => void (await command(tool, ["pull", IMAGE], { signal: w.signal })),
	});
	const { state, problem } = await ourContainer({ tool, container: plan.container });
	const made = state !== "none";
	if (problem !== undefined) w.say(`\n  ${problem}. The pack gets a new one.`);
	const port = made ? plan.port! : await freePort();
	const server: Server = made
		? (plan as Server)
		: {
				way: "container",
				port,
				user: USER,
				password: newPassword(),
				tool,
				container: `typescriptlings-postgres-${randomBytes(6).toString("hex")}`,
			};
	if (damaged() !== undefined) await assertFolderFree();
	// The value of POSTGRES_PASSWORD comes from the environment of the command, so
	// that it is not in the list of processes.
	const env = { POSTGRES_PASSWORD: server.password };
	const args = made
		? ["start", server.container!]
		: ["run", "--detach", "--name", server.container!, "--label", PACK_LABEL, "--label", folderLabel()]
				.concat("--publish", `127.0.0.1:${port}:5432`)
				.concat("--env", `POSTGRES_USER=${USER}`, "--env", "POSTGRES_PASSWORD")
				.concat(IMAGE, ...Object.entries(SPARE_THE_DISK).flatMap(([name, value]) => ["-c", `${name}=${value}`]));
	await w.step({
		title: "the server",
		why: `The exercises connect to it. It listens on port ${port}, for this computer only, and it\ndoes not start with the computer.`,
		check: () => status(server),
		deletes: damaged(),
		first: made ? undefined : "typescriptlings makes up a password and passes it on in the variable POSTGRES_PASSWORD.",
		command: line(tool, args),
		async run() {
			// Saved first: --remove has to find a container that starts and never answers.
			if (made) await saveServer(server);
			else {
				if (damaged() !== undefined) {
					await assertFolderFree();
					await rm(FOLDER, { recursive: true, force: true });
				}
				await saveServer(server);
			}
			await command(tool, args, { env, signal: w.signal }).catch((err: unknown) => {
				throw w.signal.aborted ? err : startOver(err);
			});
			for (let i = 0; i < 120 && !w.signal.aborted && (await whyNotOurs(server)) !== undefined; i++) await pause(500);
		},
	});
	return server;
}

/** Whether nobody listens at port on this computer. */
export function isFree(port: number): Promise<boolean> {
	return new Promise((resolve) => {
		const server = createServer();
		server.once("error", () => resolve(false));
		server.listen(port, "127.0.0.1", () => server.close(() => resolve(true)));
	});
}

export async function freePort(): Promise<number> {
	for (let port = FIRST_PORT; port < FIRST_PORT + 50; port++) if (await isFree(port)) return port;
	throw new Error(`the ports ${FIRST_PORT} to ${FIRST_PORT + 49} are all in use`);
}

function stopCommand(s: Pick<Server, "way" | "programs" | "tool" | "container">): [string, string[]] {
	if (s.way === "container") return [s.tool!, ["stop", s.container!]];
	return [exe(s.programs!, "pg_ctl"), ["-D", inRepo(DATA), "-m", "fast", "-w", "stop"]];
}

const stopText = (s: Server | undefined): string | undefined => s && line(...stopCommand(s));

/**
 * The command that stops our server or removes our container, or undefined when none
 * runs. problem names a container that is not ours. It throws when a server may be
 * running that is not proven to be ours. Each call proves it again.
 */
async function findStop(s: Server | undefined): Promise<{ stop?: [string, string[]]; problem?: string }> {
	assertNoLink(stopText(s));
	for (const path of [onFile("postgres"), MODULES]) own(path);
	if (s?.way === "container") {
		const { state, problem } = await ourContainer(s);
		return state === "none" ? { problem } : { stop: [s.tool!, ["rm", "--force", "--volumes", s.container!]] };
	}
	if (s !== undefined && (await canStop(s))) return { stop: stopCommand(s) };
	await assertFolderFree();
	return {};
}

export async function remove(w: Walk): Promise<void> {
	assertNoLink(stopText(loadServer()));
	for (const path of [onFile("postgres"), MODULES]) own(path);
	const folders = [...unfinished(), ...(folderIsThere() ? [FOLDER] : []), ...(existsSync(MODULES) ? [MODULES] : [])];
	if (folders.length === 0 && !isOn(postgres)) {
		w.say("There is nothing to remove: the pack postgres is not set up.");
		return;
	}
	w.say("Removing the extra pack postgres\n");
	const s = loadServer();
	const { stop, problem } = await findStop(s);
	if (problem !== undefined) w.say(`  ${problem}.`); // the folder is ours all the same
	const what = stop === undefined ? "deletes the databases of the pack" : "stops the server of the pack and deletes its databases";
	w.say(`This ${what} and the driver:`);
	if (stop !== undefined) w.say(`  Command: ${line(...stop)}`);
	for (const dir of folders) w.say(`  Delete:  ${inRepo(dir)}`);
	if (damaged() !== undefined) {
		w.say("  Its server.json cannot be read. If you chose a container, this shows it:");
		w.say(`    docker ps --all --filter label=${PACK_LABEL}`);
	}
	w.say("It leaves these alone:");
	w.say("  - every other database, and the Postgres programs or Docker themselves");
	w.say("  - what npm keeps in its own cache, because other programs may use it");
	if (s?.way === "container") w.say(`  - the image, for the same reason. To delete it: ${line(s.tool!, ["rmi", IMAGE])}`);
	w.say(`  - your code in extras/postgres/exercises and your progress in ${inRepo(STATE)}`);
	await w.yes("Do this now?");

	// Things may have changed while the question was open.
	const { stop: now } = await findStop(s);
	if (now !== undefined) {
		await command(...now);
		if (s?.way === "programs") await assertFolderFree();
	}
	// The pack is off before its folder goes, so a stop in between leaves no pack
	// that is on without a server.
	await rm(onFile("postgres"), { force: true });
	for (const dir of folders) await rm(dir, { recursive: true, force: true });
	await removeEmptyState("postgres");
	w.say("\nDone. The pack postgres is off.");
}
