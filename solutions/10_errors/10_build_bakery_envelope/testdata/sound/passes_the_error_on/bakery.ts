// Sound: one predicate checks the whole envelope, and the error goes on as it came, with fields such as `help`
export interface ApiError {
	code: string;
	message: string;
}
export type Answer<T> = { ok: true; value: T; requestId: string } | { ok: false; error: ApiError; requestId: string };
const isObject = (v: unknown): v is object => typeof v === "object" && v !== null;
/** Narrows the error with a predicate and hands on the same object, so `help` is still in it. */
const isApiError = (v: unknown): v is ApiError =>
	isObject(v) && "code" in v && typeof v.code === "string" && "message" in v && typeof v.message === "string";
interface Envelope {
	data: unknown;
	error: ApiError | null;
	meta: { request_id: string };
}
const isEnvelope = (v: unknown): v is Envelope =>
	isObject(v) &&
	"data" in v &&
	"error" in v &&
	(v.error === null || isApiError(v.error)) &&
	(v.data === null) !== (v.error === null) &&
	"meta" in v &&
	isObject(v.meta) &&
	"request_id" in v.meta &&
	typeof v.meta.request_id === "string" &&
	v.meta.request_id !== "";
export function openEnvelope<T>(body: unknown, parseData: (data: unknown) => T): Answer<T> {
	if (!isEnvelope(body)) throw new TypeError("this is no answer of the bakery");
	const { data, error, meta } = body;
	if (error !== null) return { ok: false, error, requestId: meta.request_id };
	try {
		return { ok: true, value: parseData(data), requestId: meta.request_id };
	} catch (cause) {
		throw new Error(`cannot read the data of ${meta.request_id}`, { cause });
	}
}
