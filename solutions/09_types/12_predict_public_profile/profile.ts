// A dating app shows profiles to strangers. A type says which fields of a `User` are
// public, `toPublic` returns that type, and the compiler agrees with every line.
//
// Then somebody opened the network tab of the browser and read the email address of
// the person she was looking at.
//
//	type Unpriced = Omit<Dish, "price">; // Dish without the field price
//	type Card = Pick<Dish, "name">;    // of all fields of Dish only the name
//
// Done when:
//  - the JSON of `toPublic` holds id, name, city and about, and nothing else. That stays
//    true for a field that `User` gets next year.
//  - `PublicProfile` has exactly these four fields. Reading the email of a profile does not
//    compile, and neither does reading the hash of the password.
//  - `card` returns the same text as before.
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
	return { id: user.id, name: user.name, city: user.city, about: user.about };
}

export function card(profile: PublicProfile): string {
	return `${profile.name} from ${profile.city}: ${profile.about}`;
}
