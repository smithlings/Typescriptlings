// Sound: names the charset too. JSON is always UTF-8, so nothing changes, but some older servers ask for it
export interface NewIssue {
	title: string;
	labels: string[];
}

export async function createIssue(base: string, token: string, issue: NewIssue): Promise<number> {
	const res = await fetch(new URL("/issues", base), {
		method: "POST",
		headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=utf-8" },
		body: JSON.stringify(issue),
	});
	if (!res.ok) throw new Error(`POST /issues: ${res.status}`);
	return res.status;
}

/** Sends the issues of another tracker. `file` is the text of its export, such as `[{"title":"Typo","labels":[]}]`. */
export async function importIssues(base: string, token: string, file: string): Promise<number> {
	const res = await fetch(new URL("/import", base), {
		method: "POST",
		headers: { authorization: `Bearer ${token}`, "content-type": "application/json; charset=utf-8" },
		body: file,
	});
	if (!res.ok) throw new Error(`POST /import: ${res.status}`);
	return res.status;
}
