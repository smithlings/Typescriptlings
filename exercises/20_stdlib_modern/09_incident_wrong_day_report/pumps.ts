export interface Sale {
	at: Date;
	station: string;
	fuel: string;
	litres: number;
}

// (?<at>...) gives a part of the line the name `at`, and `groups` holds the parts by name.
const LINE = /^(?<at>\S+Z) (?<station>\S+) (?<fuel>\S+) (?<litres>\d+\.\d{2})$/;

/**
 * Reads the file of the pumps, one sale in each line:
 *
 *	2026-06-30T08:15:09Z dresden diesel 38.40
 */
export function readPumps(file: string): Sale[] {
	const sales: Sale[] = [];
	for (const line of file.split("\n")) {
		if (line.trim() === "") continue;
		const { at, station, fuel, litres } = LINE.exec(line.trim())?.groups ?? {};
		if (at === undefined || station === undefined || fuel === undefined || litres === undefined) {
			throw new Error(`not a line of the pumps: ${line}`);
		}
		const time = new Date(at);
		if (Number.isNaN(time.getTime())) throw new Error(`no such time: ${line}`);
		sales.push({ at: time, station, fuel, litres: Number(litres) });
	}
	return sales;
}
