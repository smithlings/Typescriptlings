// I AM NOT DONE

// Inside try, `return promise` hands the promise to the caller unsettled.
// If it rejects later, the rejection happens outside the try, and the catch
// never runs. `return await promise` settles it here, inside the try:
//
//	try {
//		return await fetchAvatar(id);
//	} catch {
//		return DEFAULT_AVATAR;
//	}
//
// Outside a try block the two are the same, so write return await only
// where a try or a finally needs it.
//
// TODO:
//  1. Make the fallback apply when the download rejects.
export const DEFAULT_AVATAR = "https://example.com/avatars/default.png";

export async function avatarFor(userId: string, download: (id: string) => Promise<string>): Promise<string> {
	try {
		return download(userId);
	} catch {
		return DEFAULT_AVATAR;
	}
}
