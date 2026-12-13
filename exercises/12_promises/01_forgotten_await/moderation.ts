// I AM NOT DONE

// An async function always returns a Promise, and a Promise object is
// truthy whatever it will resolve to. Forget the await and
// `if (isBanned(user))` is always true:
//
//	if (await isBanned(user)) { ... } // the boolean, not the promise
//
// TypeScript catches the plain case in a condition. It cannot catch a
// promise passed somewhere that accepts unknown, so make await a habit at
// every call to an async function.
//
// TODO:
//  1. Await the check before using its answer.
export async function canPost(userId: string, isBanned: (id: string) => Promise<boolean>): Promise<boolean> {
	if (isBanned(userId)) return false;
	return true;
}
