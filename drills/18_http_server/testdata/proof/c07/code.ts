import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

async function textOf(converter: string, scan: string): Promise<string> {
	const { stdout } = await run(converter, [scan]);
	const lines = stdout.split("\n").map((line) => line.trim());
	return lines.filter((line) => line !== "").join("\n");
}

export { textOf };
