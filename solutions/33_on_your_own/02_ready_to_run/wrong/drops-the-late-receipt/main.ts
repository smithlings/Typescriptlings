// Wrong: waits for the receipts first and then for the orders, and an order brings one more receipt
// Caught by: an order on its way is finished, and then the program ends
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
			else res.writeHead(500).end();
		});
	} else if (req.method === "GET" && req.url === "/healthz") res.end(about.version);
	else res.writeHead(404).end();
});
server.once("error", refuse); // such as a port that is in use
server.listen(settings.port, () => {
	console.log(`listening on http://localhost:${(server.address() as AddressInfo).port}`);
});

const receipts: Promise<void>[] = [];

process.once("SIGTERM", async () => {
	setTimeout(() => process.exit(1), 5000).unref();
	const closed = new Promise((resolve) => server.close(resolve));
	await Promise.all(receipts);
	await closed;
	process.exit(0);
});

async function takeOrder(req: IncomingMessage, res: ServerResponse): Promise<void> {
	let text = "";
	for await (const part of req.setEncoding("utf8")) text += part;
	const order: Order = { id: randomUUID(), text };
	await appendFile(join(settings.data, "orders.txt"), `${JSON.stringify(order)}\n`);
	// Without this the customer keeps the connection for the next order, and the server waits for it.
	if (!server.listening) res.setHeader("connection", "close");
	res.writeHead(201, { "content-type": "application/json" }).end(JSON.stringify({ id: order.id }));
	// The customer has the answer already, so only the log can hear about this.
	receipts.push(sendReceipt(settings.mail, order).catch((err: unknown) => console.error(`no receipt for order ${order.id}:`, err)));
}
