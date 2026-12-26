// getJSON is the helper every request of a small API client goes through.
// Whatever it resolves with, callers treat as the data they asked for, so it
// is the one place that decides which answers are data and which are
// failures. A failure should say which request failed and how, so the log
// line points at the right service.
//
// A request has a method (GET asks for something, POST sends something), a URL
// and sometimes a body. The answer has a status, which is a number, and a body.
// People write 2xx for 200 to 299, which means that it worked. 4xx says that the
// request was wrong, and 5xx that the server failed.
//
//	const res = await fetch(url);
//	res.status; // 200, 404, 500, ...
//	res.ok;     // true for 200 to 299
//
// Done when: `getJSON` resolves with the parsed body of a 2xx response, and
// rejects for any other status with a message such as
// `GET http://localhost/products/p1: 500`.
export async function getJSON(url: string): Promise<unknown> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.json();
}
