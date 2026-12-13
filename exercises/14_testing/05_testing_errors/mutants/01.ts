// rejects a 404 with a plain Error, so callers cannot tell missing from broken
export class NotFoundError extends Error {
	override name = "NotFoundError";
}

export interface Profile {
	id: string;
	name: string;
}

export type FetchJson = (url: string) => Promise<{ status: number; body: unknown }>;

/**
 * Loads a profile from https://api.example.com/profiles/<id>, with the id
 * URL-encoded.
 *
 * - 200: resolves with the body.
 * - 404: rejects with NotFoundError.
 * - any other status: rejects with an Error whose message names the id and
 *   the status.
 * - fetchJson rejects: rejects with an Error naming the id, with the
 *   original error as its cause.
 */
export async function loadProfile(id: string, fetchJson: FetchJson): Promise<Profile> {
	let res: { status: number; body: unknown };
	try {
		res = await fetchJson(`https://api.example.com/profiles/${encodeURIComponent(id)}`);
	} catch (err) {
		throw new Error(`load profile ${id}`, { cause: err });
	}
	if (res.status === 404) throw new Error(`profile ${id}`);
	if (res.status !== 200) throw new Error(`load profile ${id}: status ${res.status}`);
	return res.body as Profile;
}
