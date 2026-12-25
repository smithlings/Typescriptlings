// Wrong: the type is correct, and the object still holds all six fields
// Caught by: a stranger gets four fields and no more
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
	return user;
}

export function card(profile: PublicProfile): string {
	return `${profile.name} from ${profile.city}: ${profile.about}`;
}
