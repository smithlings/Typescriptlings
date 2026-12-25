// Wrong: the object is right, and the type still offers the hash
// Caught by: the type of a profile has the same four fields
export interface User {
	id: string;
	name: string;
	city: string;
	about: string;
	email: string;
	passwordHash: string;
}

export type PublicProfile = Omit<User, "email" | "paswordHash">;

/** What the server sends to a stranger. */
export function toPublic(user: User): PublicProfile {
	return { id: user.id, name: user.name, city: user.city, about: user.about, passwordHash: undefined as never };
}

export function card(profile: PublicProfile): string {
	return `${profile.name} from ${profile.city}: ${profile.about}`;
}
