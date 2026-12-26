// Wrong: forgets that typeof null is "object", so its own check crashes
// Caught by: a body that is not a Forecast is refused where it arrives
export interface Day {
	date: string;
	celsius: number;
}

export interface Forecast {
	city: string;
	days: Day[];
}

function isDay(value: unknown): value is Day {
	return (
		typeof value === "object" &&
		value !== null &&
		"date" in value &&
		typeof value.date === "string" &&
		"celsius" in value &&
		typeof value.celsius === "number"
	);
}

function isForecast(value: unknown): value is Forecast {
	const data = value as Forecast;
	return typeof data === "object" && typeof data.city === "string" && Array.isArray(data.days) && data.days.every(isDay);
}

export async function forecast(base: string, city: string): Promise<Forecast> {
	const url = `${base}/forecast/${encodeURIComponent(city)}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	const data: unknown = await res.json();
	if (!isForecast(data)) throw new Error(`GET ${url}: unexpected body ${JSON.stringify(data)}`);
	return data;
}
