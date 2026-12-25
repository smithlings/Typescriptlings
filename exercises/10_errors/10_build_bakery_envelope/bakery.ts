// I AM NOT DONE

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

export function openEnvelope<T>(body: any, parseData: (data: unknown) => T): Answer<T> {
	if (body.data) return { ok: true, value: parseData(body.data), requestId: body.meta.request_id };
	return { ok: false, error: { code: "UNREACHABLE", message: "The bakery cannot be reached" }, requestId: "" };
}
