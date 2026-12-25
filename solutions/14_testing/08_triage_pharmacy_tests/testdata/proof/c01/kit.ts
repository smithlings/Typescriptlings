/** Takes the tests of a case instead of running them, so that a proof can run them against several versions of the code. */
const tests = new Map<string, () => unknown>();

export function test(name: string, body: () => unknown): void {
	tests.set(name, body);
}

/** The result that `node --test` would show for the test with this name. */
export async function colour(name: string): Promise<"green" | "red"> {
	const body = tests.get(name);
	if (body === undefined) throw new Error(`there is no test "${name}"`);
	try {
		await body();
		return "green";
	} catch {
		return "red";
	}
}
