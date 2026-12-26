// Sound: the public fields are written down one by one. Whoever reads the interface knows what a stranger gets
export const card = (profile: PublicProfile): string => `${profile.name} from ${profile.city}: ${profile.about}`;
export interface User {
	id: string;
	name: string;
	city: string;
	about: string;
	email: string;
	passwordHash: string;
}
export interface PublicProfile {
	readonly id: string;
	readonly name: string;
	readonly city: string;
	readonly about: string;
}
export function toPublic(user: User): PublicProfile {
	return { id: user.id, name: user.name, city: user.city, about: user.about };
}
