// I AM NOT DONE

// A fallback for a download that can fail: try the CDN, and if anything goes
// wrong, show the default avatar rather than a broken image. A try/catch in
// an async function covers what happens inside the try, and for a promise
// "inside" is not always where it looks.
//
//	async function latestBuild(repo: Repo): Promise<Build> {
//		return repo.fetchLatest(); // an async function may return a promise
//	}
//
// Done when: `avatarFor` returns the downloaded URL, and `DEFAULT_AVATAR`
// when the download rejects.
export const DEFAULT_AVATAR = "https://example.com/avatars/default.png";

export async function avatarFor(userId: string, download: (id: string) => Promise<string>): Promise<string> {
	try {
		return download(userId);
	} catch {
		return DEFAULT_AVATAR;
	}
}
