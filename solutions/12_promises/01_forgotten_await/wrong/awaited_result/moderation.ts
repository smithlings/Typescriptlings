// Wrong: waits for what filter returns, which is not a promise
// Caught by: only the banned users are listed
type Lookup = (id: string) => Promise<boolean>;

export async function canPost(userId: string, isBanned: Lookup): Promise<boolean> {
	if (await isBanned(userId)) return false;
	return true;
}

export async function bannedAmong(userIds: readonly string[], isBanned: Lookup): Promise<string[]> {
	return await Promise.all(userIds.filter((id) => isBanned(id)));
}

export function isKnownSpammer(userId: string, isListed: Lookup): Promise<boolean> {
	return isListed(userId);
}
