// I AM NOT DONE

// This module is the part of an HTTP client library that fills in the
// headers every request needs: a user agent, an accept header, and a
// request id. Applications build one base request for a service and pass it
// to the client for every call, so the client must leave that base exactly
// as it was given.
//
// One idea from an earlier chapter is wrong in this code.
//
// Done when: `withDefaults` returns an `OutgoingRequest` with the defaults
// filled in, keeps any header the caller set, and leaves the caller's
// request as it was, a frozen one included.
export interface OutgoingRequest {
	url: string;
	method: string;
	headers: Record<string, string>;
}

export interface ClientDefaults {
	readonly userAgent: string;
	readonly requestId: () => string;
}

export function withDefaults(request: OutgoingRequest, defaults: ClientDefaults): OutgoingRequest {
	request.headers["user-agent"] ??= defaults.userAgent;
	request.headers.accept ??= "application/json";
	request.headers["x-request-id"] ??= defaults.requestId();
	return request;
}
