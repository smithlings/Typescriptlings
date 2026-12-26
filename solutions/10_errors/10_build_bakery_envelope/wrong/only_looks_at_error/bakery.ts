// Wrong: takes every body without an error as a success, also when both fields are null
// Caught by: a body that is no envelope throws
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

	if (error !== null) return { ok: false, error: readError(error, body), requestId };
	try {
		return { ok: true, value: parseData(data), requestId };
	} catch (cause) {
		throw new Error(`cannot read the data of request ${requestId}`, { cause });
	}
}
