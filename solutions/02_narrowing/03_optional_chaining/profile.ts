// a?.b stops and gives undefined when a is null or undefined, instead of
// throwing "Cannot read properties of undefined". It pairs with ?? for a
// fallback:
//
//	const city = user.address?.city ?? "unknown";
//
// Use it for data that is allowed to be missing, such as optional fields in
// an API response. Do not sprinkle it over data that must be there: a crash
// on missing required data is better than a quiet undefined.
//
// TODO:
//  1. Make avatarUrl work for users with no profile or no avatar.
export interface User {
	id: string;
	profile?: { avatar?: { url: string } };
}

export function avatarUrl(user: User): string {
	return user.profile?.avatar?.url ?? `https://example.com/avatars/default.png`;
}
