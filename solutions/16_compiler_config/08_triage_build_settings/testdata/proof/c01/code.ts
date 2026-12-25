import { readFileSync } from "node:fs";
import { join } from "node:path";

const WELCOME = readFileSync(join(import.meta.dirname, "welcome.html"), "utf8");

function welcomePage(): Response {
	return new Response(WELCOME, { headers: { "content-type": "text/html; charset=utf-8" } });
}

export { welcomePage };
