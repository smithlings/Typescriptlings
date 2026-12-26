// Wrong: makes the callback of filter async, which still returns a promise
// Caught by: only the banned users are listed
type Lookup = (id: string) => Promise<boolean>;

export async function canPost(userId: string, isBanned: Lookup): Promise<boolean> {
	if (await isBanned(userId)) return false;
	return true;
}

export async function bannedAmong(userIds: readonly string[], isBanned: Lookup): Promise<string[]> {
	return userIds.filter(async (id) => await isBanned(id));
}

export function isKnownSpammer(userId: string, isListed: Lookup): Promise<boolean> {
	return isListed(userId);
}
