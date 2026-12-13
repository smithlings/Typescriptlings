// fetch sends a body as-is. Pass it an object and it calls String() on it,
// so the server receives "[object Object]". To send JSON, serialise it and
// say so in the content-type header:
//
//	await fetch(url, {
//		method: "POST",
//		headers: { "content-type": "application/json" },
//		body: JSON.stringify(payload),
//	});
//
// TODO:
//  1. Send the issue as JSON with the right content-type.
export interface NewIssue {
	title: string;
	labels: string[];
}

export async function createIssue(base: string, token: string, issue: NewIssue): Promise<number> {
	const res = await fetch(new URL("/issues", base), {
		method: "POST",
		headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
		body: JSON.stringify(issue),
	});
	if (!res.ok) throw new Error(`POST /issues: ${res.status}`);
	return res.status;
}
