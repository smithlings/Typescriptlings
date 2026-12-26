// A bakery takes orders with this small server. POST /orders saves the text of an order, answers
// with its id, and has a mail service send the receipt. On your laptop that works. Soon it runs
// on a computer that you have never seen, started by a program and not by you.
//
// Its settings come from the environment (24_architecture/02_config_at_startup). To try it in bash:
//
//	mkdir -p /tmp/bakery
//	BAKERY_PORT=3000 BAKERY_DATA=/tmp/bakery BAKERY_MAIL=http://localhost:2525/ node main.ts
//
// The exercise has three stages. Stage 2 is about the end of the program, and stage 3 about a bad day.
//
// Done when: the program can be started anywhere, and says what it needs:
//  - BAKERY_PORT is the port to listen on, 0 to 65535, where 0 asks the system for a free one.
//    It accepts connections from other computers, so give `listen` no host name.
//  - BAKERY_DATA is the folder for orders.txt, and BAKERY_MAIL the http or https address of the mail service.
//  - If settings are missing, empty or wrong, such as "0xbb8" for a port or "localhost:2525" for an
//    address, it names every one of them on stderr. A folder that does not exist is wrong, and the
//    program does not make it. If the port is in use, stderr names the port.
//  - In these cases it prints nothing on stdout and exits with code 1.
//  - Otherwise its first line on stdout is "listening on http://localhost:3000", with the real port.
//  - GET /healthz answers 200, and its text is the version from the package.json next to main.ts.
//  - It works from any folder and writes only into BAKERY_DATA. It needs no packages.

import { randomUUID } from "node:crypto";
import { statSync } from "node:fs";
import { appendFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { type Order, sendReceipt } from "./mail.ts";
import about from "./package.json" with { type: "json" };

interface Settings {
	readonly port: number;
	readonly data: string;
	readonly mail: string;
}

/** Reads all settings before it complains, so that nobody has to start the program three times to hear it all. */
function readSettings(env: NodeJS.ProcessEnv): Settings {
	const { BAKERY_PORT: port = "", BAKERY_DATA: data = "", BAKERY_MAIL: mail = "" } = env;
	const problems: string[] = [];
	if (!/^\d{1,5}$/.test(port) || Number(port) > 65_535) problems.push(`BAKERY_PORT must be a port from 0 to 65535, got "${port}"`);
	if (data === "" || !statSync(data, { throwIfNoEntry: false })?.isDirectory())
		problems.push(`BAKERY_DATA must be a folder that exists, got "${data}"`);
	if (!/^https?:$/.test(URL.parse(mail)?.protocol ?? "")) problems.push(`BAKERY_MAIL must be an http or https address, got "${mail}"`);
	if (problems.length > 0) throw new Error(problems.join("\n"));
	return { port: Number(port), data, mail };
}

function refuse(err: unknown): never {
	console.error(err instanceof Error ? err.message : err);
	process.exit(1);
}

function load(): Settings {
	try {
		return readSettings(process.env);
	} catch (err) {
		return refuse(err);
	}
}

const settings = load();
const server = createServer((req, res) => {
	if (req.method === "POST" && req.url === "/orders") {
		takeOrder(req, res).catch((err: unknown) => {
			// One order went wrong. Everybody else is still being served.
			console.error("an order was not taken:", err);
			if (res.headersSent) res.destroy();
			else res.writeHead(500, ending()).end();
		});
	} else if (req.method === "GET" && req.url === "/healthz") res.writeHead(200, ending()).end(about.version);
	else res.writeHead(404, ending()).end();
});
server.once("error", refuse); // such as a port that is in use
server.listen(settings.port, () => {
	console.log(`listening on http://localhost:${(server.address() as AddressInfo).port}`);
});

/** How long running requests may take once the program has to end. */
const PATIENCE_MS = 5000;

process.once("SIGTERM", () => {
	// No exit here: the program ends when nothing is left to do, and a receipt may still be on its way.
	server.close();
	setTimeout(() => {
		console.error(`some work did not finish in ${PATIENCE_MS} ms`);
		process.exit(1);
	}, PATIENCE_MS).unref(); // the limit alone does not keep the program
});

/** A header for every answer. Without it a customer keeps the connection after SIGTERM, and the server waits for that. */
const ending = (): { connection?: string } => (server.listening ? {} : { connection: "close" });

async function takeOrder(req: IncomingMessage, res: ServerResponse): Promise<void> {
	let text = "";
	for await (const part of req.setEncoding("utf8")) text += part;
	const order: Order = { id: randomUUID(), text };
	await appendFile(join(settings.data, "orders.txt"), `${JSON.stringify(order)}\n`);
	res.writeHead(201, { ...ending(), "content-type": "application/json" }).end(JSON.stringify({ id: order.id }));
	// The customer has the answer already, so only the log can hear about this.
	sendReceipt(settings.mail, order).catch((err: unknown) => console.error(`no receipt for order ${order.id}:`, err));
}
