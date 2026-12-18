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
// Chapters 21 and 22 do this with a schema validator.
//
// Done when: `forecast` resolves with a `Forecast` only when the body has a
// string city and a numeric celsius, and rejects with "unexpected body"
// otherwise.
export interface Forecast {
	city: string;
	celsius: number;
}

function isForecast(value: unknown): value is Forecast {
	return (
		typeof value === "object" &&
		value !== null &&
		"city" in value &&
		typeof value.city === "string" &&
		"celsius" in value &&
		typeof value.celsius === "number"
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
