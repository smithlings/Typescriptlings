import { readFileSync, writeFileSync } from "node:fs";

function writeLabels(readers: string, labels: string): number {
	const out: string[] = [];
	for (const line of readFileSync(readers, "utf8").split("\n")) {
		const [name, street, town] = line.split(";");
		if (name && street && town) out.push(`${name}\n${street}\n${town}\n`);
	}
	writeFileSync(labels, out.join("\n"));
	return out.length;
}

export { writeLabels };
