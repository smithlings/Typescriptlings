// fetch sends a body as it is given. Pass it an object and it calls String()
// on it, so the server receives "[object Object]", and without a
// content-type the server cannot tell JSON from form data anyway. A body is
// text or bytes, and its headers say what kind:
//
//	await fetch(url, {
//		method: "PUT",
//		headers: { "content-type": "text/csv" },
//		body: rows.join("\n"),
//	});
//
// Done when: `createIssue` sends the `NewIssue` as a JSON body labelled as
// JSON, with the bearer token, and returns the status.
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
