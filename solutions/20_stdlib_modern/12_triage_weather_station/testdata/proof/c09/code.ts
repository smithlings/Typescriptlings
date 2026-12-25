import { rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function publish(target: string, forecast: string): Promise<void> {
	const draft = join(tmpdir(), "forecast.json");
	await writeFile(draft, forecast);
	await rename(draft, target);
}

export { publish };
