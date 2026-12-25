// Wrong: only looks for null, so an answer without data is a success with undefined in it
// Caught by: a body that is no envelope throws
export interface ApiError { code: string; message: string }
export type Answer<T> = { ok: true; value: T; requestId: string } | { ok: false; error: ApiError; requestId: string };
const isObject = (v: unknown): v is object => typeof v === "object" && v !== null;
/** { error: null, meta } has no data at all, and it becomes { ok: true, value: undefined }. */
export function openEnvelope<T>(input: unknown, parseData: (data: unknown) => T): Answer<T> {
	if (!isObject(input)) throw new TypeError("no envelope");
	const { data, error, meta }: { data?: unknown; error?: unknown; meta?: unknown } = input;
	const id: unknown = isObject(meta) && "request_id" in meta ? meta.request_id : undefined;
	if (typeof id !== "string" || id === "") throw new TypeError("no request id");
	if (error === null) {
		if (data === null) throw new TypeError(`neither data nor error (${id})`);
		try {
			return { ok: true, value: parseData(data), requestId: id };
		} catch (cause) {
			throw new Error(`cannot read the data of ${id}`, { cause });
		}
	}
	if (data !== null || !isObject(error) || !("code" in error && "message" in error) || typeof error.code !== "string" || typeof error.message !== "string") throw new TypeError(`bad error (${id})`);
	return { ok: false, error: { code: error.code, message: error.message }, requestId: id };
}
