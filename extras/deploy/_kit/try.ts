// The last step of setup: a program starts, gets SIGTERM, cleans up and ends by itself.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { noSignals } from "./deploy.ts";

if (noSignals !== false) {
	console.log(`${noSignals}. The test that needs it is skipped, and all others work.`);
	process.exit();
}
const program = `
	const open = setInterval(() => {}, 1000);
	process.on("SIGTERM", () => { console.log("cleaned up"); clearInterval(open); });
	console.log("started");
`;
const child = spawn(process.execPath, ["--eval", program], { stdio: ["ignore", "pipe", "inherit"] });
const giveUp = setTimeout(() => child.kill("SIGKILL"), 20_000);
let out = "";
child.stdout.setEncoding("utf8").on("data", (part: string) => {
	if (out === "") child.kill("SIGTERM");
	out += part;
});
const [code] = (await once(child, "close")) as [number | null];
clearTimeout(giveUp);
if (code !== 0 || out !== "started\ncleaned up\n") {
	console.error(`the program did not end as it should: exit code ${code}, and it printed ${JSON.stringify(out)}`);
	process.exit(1);
}
console.log("a program got SIGTERM, cleaned up and ended by itself.");
