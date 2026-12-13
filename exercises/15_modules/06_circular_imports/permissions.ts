// I AM NOT DONE

// Two modules that import each other form a cycle. Node evaluates one of
// them first, and while it runs, the other's exports do not exist yet. A
// const read during that time throws "Cannot access 'ROLES' before
// initialization". The compiler does not catch it.
//
// Here permissions.ts imports users.ts, and users.ts reads ROLES from
// permissions.ts at the top level. Whichever is imported first, one of them
// runs too early.
//
// The fix is to move what both need into a module that imports neither. A
// cycle is usually a sign that two modules share something that belongs on
// its own.
//
// TODO:
//  1. Move ROLES into roles.ts, and import it from there in both files.
import { defaultUser } from "./users.ts";

export const ROLES = ["viewer", "editor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function canEdit(role: Role): boolean {
	return ROLES.indexOf(role) >= ROLES.indexOf("editor");
}

export function guestCanEdit(): boolean {
	return canEdit(defaultUser.role);
}
