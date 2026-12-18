// a?.b stops and gives undefined when a is null or undefined, instead of
// throwing "Cannot read properties of undefined". Use it for data that is
// allowed to be missing, such as optional fields in an API response. Do not
// sprinkle it over data that must be there: a crash on missing required data
// is better than a quiet undefined.
//
//	const city = order.shipping?.address.city; // shipping may be absent
//
// TODO:
//  1. Read the compile errors: they point at each part that may be missing.
//  2. Fall back to the default avatar when there is nothing to read.
//
// Done when: `avatarUrl` returns the user's avatar, or the default URL for a
// user with no profile or no avatar.
export interface User {
	id: string;
	profile?: { avatar?: { url: string } };
}

export function avatarUrl(user: User): string {
	return user.profile?.avatar?.url ?? `https://example.com/avatars/default.png`;
}
