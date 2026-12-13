// fetch only rejects when no response arrives at all: DNS failure, refused
// connection, an abort. A 404 or a 500 is a response, so fetch resolves, and
// code that goes straight to res.json() treats an error page as data.
//
//	const res = await fetch(url);
//	if (!res.ok) throw new Error(`${res.status} from ${url}`);
//
// res.ok is true for 200 to 299. Check it on every request, in one place, such
// as a small helper that every call goes through.
//
// TODO:
//  1. Throw when the response is not ok, with the method, URL and status in
//     the message.
export async function getJSON(url: string): Promise<unknown> {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`GET ${url}: ${res.status}`);
	return res.json();
}
