// Wrong: toPublic is right, and the type still has every field that nobody thought of
// Caught by: the type of a profile has the same four fields
export const card = (profile: PublicProfile): string => `${profile.name} from ${profile.city}: ${profile.about}`;
export interface User { id: string; name: string; city: string; about: string; email: string; passwordHash: string }
/** The type still says that a profile can hold more, such as a phone number. */
export type PublicProfile = Pick<User, "id" | "name" | "city" | "about"> & { phone?: string };
export const toPublic = ({ id, name, city, about }: User): PublicProfile => ({ id, name, city, about });
