// Wrong: takes two fields away and sends the rest, also what User gets next year
// Caught by: a field that is added next year stays private
export const card = (profile: PublicProfile): string => `${profile.name} from ${profile.city}: ${profile.about}`;
export interface User { id: string; name: string; city: string; about: string; email: string; passwordHash: string }
export type PublicProfile = Omit<User, "email" | "passwordHash">;
export const toPublic = ({ email: _, passwordHash: __, ...rest }: User): PublicProfile => rest;
