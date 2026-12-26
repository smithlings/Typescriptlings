// Wrong: takes two fields away, so the phone number of next year is sent
// Caught by: a field that is added next year stays private
export interface User {
	id: string;
	name: string;
	city: string;
	about: string;
	email: string;
	passwordHash: string;
}

export type PublicProfile = Pick<User, "id" | "name" | "city" | "about">;

/** What the server sends to a stranger. */
export function toPublic(user: User): PublicProfile {
	const { email: _email, passwordHash: _hash, ...rest } = user;
	return rest;
}

export function card(profile: PublicProfile): string {
	return `${profile.name} from ${profile.city}: ${profile.about}`;
}
