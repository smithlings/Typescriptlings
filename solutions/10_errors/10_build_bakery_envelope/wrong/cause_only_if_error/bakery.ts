// Wrong: keeps the cause only if it is an Error, and the text that parseData threw is gone
// Caught by: what parseData threw is the cause, also when it is no Error
export interface ApiError { code: string; message: string }
export type Answer<T> = { ok: true; value: T; requestId: string } | { ok: false; error: ApiError; requestId: string };
const isObject = (v: unknown): v is object => typeof v === "object" && v !== null;
export function openEnvelope<T>(body: unknown, parseData: (data: unknown) => T): Answer<T> {
	if (!isObject(body) || !("data" in body && "error" in body && "meta" in body)) throw new TypeError("no envelope");
	const { data, error, meta } = body;
	if (!isObject(meta) || !("request_id" in meta) || typeof meta.request_id !== "string" || meta.request_id === "") throw new TypeError("no request id");
	const requestId = meta.request_id;
	if ((data === null) === (error === null)) throw new TypeError(`one of data and error is null (${requestId})`);
	if (error === null) {
		try {
			return { ok: true, value: parseData(data), requestId };
		} catch (cause) {
			throw new Error(`cannot read the data of ${requestId}`, { cause: cause instanceof Error ? cause : undefined });
		}
	}
	if (!isObject(error) || !("code" in error && "message" in error) || typeof error.code !== "string" || typeof error.message !== "string") throw new TypeError(`bad error (${requestId})`);
	return { ok: false, error: { code: error.code, message: error.message }, requestId };
}
