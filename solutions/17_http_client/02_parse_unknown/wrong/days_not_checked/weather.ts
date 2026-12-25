// Wrong: checks that days is a list and trusts what is in it
// Caught by: a body that is not a Forecast is refused where it arrives
export interface Day {
	date: string;
	celsius: number;
}

export interface Forecast {
	city: string;
	days: Day[];
}

function isForecast(value: unknown): value is Forecast {
	return (
		typeof value === "object" &&
		value !== null &&
		"city" in value &&
		typeof value.city === "string" &&
		"days" in value &&
		Array.isArray(value.days)
	);
}

export async function forecast(base: string, city: string): Promise<Forecast> {
	const url = `${base}/forecast/${encodeURIComponent(city)}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	const data: unknown = await res.json();
	if (!isForecast(data)) throw new Error(`GET ${url}: unexpected body ${JSON.stringify(data)}`);
	return data;
}
