export interface Station {
	name: string;
	/** For the website, which shows whether a station is open right now. */
	zone: string;
	hours: string;
}

export const STATIONS: ReadonlyMap<string, Station> = new Map([
	["berlin-nord", { name: "Berlin Nord", zone: "Europe/Berlin", hours: "day and night" }],
	["berlin-ost", { name: "Berlin Ost", zone: "Europe/Berlin", hours: "day and night" }],
	["dresden", { name: "Dresden", zone: "Europe/Berlin", hours: "05:00 to 22:00" }],
	["porto", { name: "Porto", zone: "Europe/Lisbon", hours: "06:00 to 22:00" }],
]);
