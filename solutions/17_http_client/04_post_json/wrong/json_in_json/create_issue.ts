// Wrong: makes JSON of a text that is JSON already, so the server gets one long string
// Caught by: the issues of an export file arrive as a list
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
		body: JSON.stringify(file),
	});
	if (!res.ok) throw new Error(`POST /import: ${res.status}`);
	return res.status;
}
