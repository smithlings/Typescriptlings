// I AM NOT DONE

// An async function always returns a Promise, and a Promise object is truthy
// whatever it will resolve to. A check that does not wait for its answer
// passes every time, and a banned user can post.
//
//	const user = await loadUser(id); // the User, not a Promise<User>
//
// TypeScript catches the plain case in a condition. It cannot catch a
// promise passed somewhere that accepts unknown, so wait for every call to an
// async function whose result you use.
//
// Done when: `canPost` answers false for a banned user and true for anyone
// else.
export async function canPost(userId: string, isBanned: (id: string) => Promise<boolean>): Promise<boolean> {
	if (isBanned(userId)) return false;
	return true;
}
