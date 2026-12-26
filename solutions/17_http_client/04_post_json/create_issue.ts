// fetch sends a body as it is given. Pass it an object and it calls String()
// on it, so the server receives "[object Object]", and without a
// content-type the server cannot tell JSON from form data anyway. Headers are
// lines with a name and a value that travel with a request or an answer. A body
// is text or bytes, and the content-type header says what kind:
//
//	await fetch(url, {
//		method: "PUT",
//		headers: { "content-type": "text/csv" },
//		body: rows.join("\n"),
//	});
//
// Done when: `createIssue` sends the `NewIssue` as a JSON body labelled as
// JSON, with the bearer token, and returns the status; `importIssues` does the
// same for all issues in an export file. A bearer token is a secret text that
// tells the server who is asking. The shipped code sends it already.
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

/** Sends the issues of another tracker. `file` is the text of its export, such as `[{"title":"Typo","labels":[]}]`. */
export async function importIssues(base: string, token: string, file: string): Promise<number> {
	const res = await fetch(new URL("/import", base), {
		method: "POST",
		headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
		body: file,
	});
	if (!res.ok) throw new Error(`POST /import: ${res.status}`);
	return res.status;
}
