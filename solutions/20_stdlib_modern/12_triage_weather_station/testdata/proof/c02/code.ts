import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.env.STATIONS ??= fileURLToPath(new URL("./stations.json", import.meta.url));

const stations: Record<string, string> = JSON.parse(readFileSync(process.env.STATIONS!, "utf8"));

function stationName(id: string): string {
	return stations[id] ?? `station ${id}`;
}

export { stations, stationName };
