import { readFileSync } from "node:fs";

process.env.STATIONS ??= new URL("./stations.json", import.meta.url).pathname;

const stations: Record<string, string> = JSON.parse(readFileSync(process.env.STATIONS!, "utf8"));

function stationName(id: string): string {
	return stations[id] ?? `station ${id}`;
}

export { stations, stationName };
