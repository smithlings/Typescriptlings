// A Promise stands for an answer that comes later. It resolves with the answer or
// rejects with an error, and once it has done either, it has settled. In a
// function marked `async`, `await` waits for that.
//
// An async function always returns a Promise, and a Promise object is truthy
// whatever it will resolve to. A check that does not wait gives everybody the
// same answer: here every user looks banned, and nobody can post.
//
//	const user = await loadUser(id); // the User, not a Promise<User>
//
// TypeScript catches the plain case in a condition. It cannot catch a
// promise passed somewhere that accepts unknown, and the callback of filter
// is such a place. So wait for every async call whose result you use. A
// function that only hands the promise on to its caller uses nothing.
//
// Done when: `canPost` answers false for a banned user and true for anyone
// else, `bannedAmong` resolves with the banned ids in the order given, and
// `isKnownSpammer` answers what the lookup says. One of the three is right as
// it is.
type Lookup = (id: string) => Promise<boolean>;

export async function canPost(userId: string, isBanned: Lookup): Promise<boolean> {
	if (await isBanned(userId)) return false;
	return true;
}

export async function bannedAmong(userIds: readonly string[], isBanned: Lookup): Promise<string[]> {
	const found: string[] = [];
	for (const id of userIds) {
		if (await isBanned(id)) found.push(id);
	}
	return found;
}

export function isKnownSpammer(userId: string, isListed: Lookup): Promise<boolean> {
	return isListed(userId);
}
