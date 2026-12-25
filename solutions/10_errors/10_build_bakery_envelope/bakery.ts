// A café orders its bread from a wholesale bakery over an API. Every answer of the bakery
// has the status 200, also when there is no bread. BAKERY.md describes what is inside.
//
// Yesterday the page said "The bakery cannot be reached". In truth the
// bakery had answered that 0 rolls were left. When the café called
// the bakery about it, they asked for the request id, and nobody had it.
//
// Done when: `openEnvelope(body, parseData)` returns an `Answer`:
//  - with the data, read by `parseData`, when the bakery sends data. The data
//    can be anything but null, also 0, false, "" or an empty list.
//  - with the `ApiError` of the bakery when it sends an error. `parseData` is not called.
//  - with the request id in both cases.
//  - A body that is not as in BAKERY.md, or that `parseData` cannot read, is nobody's
//    answer: `openEnvelope` throws an error. If `parseData` threw, what it threw is
//    the `cause`, whatever it is, and the message has the request id.
//  - your code has no `any`, no `as` and no `!`.
export interface ApiError {
	code: string;
	message: string;
}

/** What the bakery said, and the id to ask them about it. */
export type Answer<T> = { ok: true; value: T; requestId: string } | { ok: false; error: ApiError; requestId: string };

type Fields = Partial<Record<string, unknown>>;

const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

function damaged(what: string, body: unknown): never {
	throw new Error(`this is no answer of the bakery, ${what}: ${JSON.stringify(body)}`);
}

function readError(error: unknown, body: unknown): ApiError {
	if (!isObject(error) || typeof error.code !== "string" || typeof error.message !== "string") {
		return damaged("error has no code or no message", body);
	}
	return { code: error.code, message: error.message };
}

export function openEnvelope<T>(body: unknown, parseData: (data: unknown) => T): Answer<T> {
	if (!isObject(body) || !isObject(body.meta)) return damaged("meta is missing", body);
	const { data, error, meta } = body;
	const requestId = meta.request_id;
	if (typeof requestId !== "string" || requestId === "") return damaged("request_id is missing", body);
	if (data === undefined || error === undefined) return damaged("data or error is missing", body);
	if ((data === null) === (error === null)) return damaged("one of data and error has to be null", body);

	if (error !== null) return { ok: false, error: readError(error, body), requestId };
	try {
		return { ok: true, value: parseData(data), requestId };
	} catch (cause) {
		throw new Error(`cannot read the data of request ${requestId}`, { cause });
	}
}
