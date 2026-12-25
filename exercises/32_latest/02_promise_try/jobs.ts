// I AM NOT DONE

// A job queue calls handlers that may be sync or async, and may throw before
// they return anything. Promise.resolve(handler()) calls the handler first,
// so a synchronous throw escapes as a plain exception and skips every
// .catch the queue attached. Promise.try(handler) calls it inside the
// promise, so every failure arrives as a rejection:
//
//	Promise.try(() => JSON.parse(body)).catch(report);
//
// Use it wherever a function returns a promise but calls code that might
// throw synchronously.
//
// Done when: `runJob` always returns a promise, and a handler that throws
// synchronously gives a rejected one.
export function runJob<T>(handler: () => T | Promise<T>): Promise<T> {
	return Promise.resolve(handler());
}
