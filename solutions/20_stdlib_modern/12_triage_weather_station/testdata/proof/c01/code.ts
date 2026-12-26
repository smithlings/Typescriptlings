import { readFile, writeFile } from "node:fs/promises";

interface Warning {
	at: Date;
	text: string;
}

async function save(path: string, warnings: Warning[]): Promise<void> {
	await writeFile(path, JSON.stringify(warnings));
}

async function warningsSince(path: string, since: Date): Promise<Warning[]> {
	const warnings = JSON.parse(await readFile(path, "utf8")) as Warning[];
	return warnings.filter((warning) => warning.at > since);
}

export { save, warningsSince, type Warning };
