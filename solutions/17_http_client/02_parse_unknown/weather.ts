// Another service's JSON is outside data, like a request body: its shape is
// a promise someone else made, and they can break it in a deploy you never
// hear about. A cast such as `as Forecast` believes them, and a wrong shape
// fails three functions later with "cannot read properties of null", far
// from the request that caused it. Treat the body as unknown and fail where
// it arrives, saying what was wrong:
//
//	const data: unknown = await res.json();
//	if (!isInvoice(data)) throw new Error("billing API: unexpected body");
//
// A check like isInvoice returns `value is Invoice`, and the compiler believes
// that without comparing it with the code inside: a field you forget to check
// is a cast again. Chapters 21 and 22 do this with a schema validator.
//
// Done when: `forecast` resolves only with a real `Forecast`:
//  - It has a string city and a list of days, which may be empty.
//  - Each day has a string date and a numeric celsius.
//  - For any other JSON it rejects with "unexpected body" in the message.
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
	return (
		typeof value === "object" &&
		value !== null &&
		"city" in value &&
		typeof value.city === "string" &&
		"days" in value &&
		Array.isArray(value.days) &&
		value.days.every(isDay)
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
