// I AM NOT DONE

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
import { appendFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { join } from "node:path";
import { type Order, sendReceipt } from "./mail.ts";

const server = createServer((req, res) => {
	if (req.method === "POST" && req.url === "/orders") void takeOrder(req, res);
	else res.writeHead(404).end();
});
server.listen(3000, () => console.log("The bakery is open"));

async function takeOrder(req: IncomingMessage, res: ServerResponse): Promise<void> {
	let text = "";
	for await (const part of req.setEncoding("utf8")) text += part;
	const order: Order = { id: randomUUID(), text };
	await appendFile(join("data", "orders.txt"), `${JSON.stringify(order)}\n`);
	res.writeHead(201, { "content-type": "application/json" }).end(JSON.stringify({ id: order.id }));
	await sendReceipt("http://localhost:2525/", order);
}
