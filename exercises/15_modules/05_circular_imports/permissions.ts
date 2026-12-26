// I AM NOT DONE

// Two modules that import each other form a cycle:
//
//	// a.ts                        // b.ts
//	import { b } from "./b.ts";    import { a } from "./a.ts";
//
// Node has to start one of them first. The compiler checks types, not the
// order in which modules run, so it says nothing about a cycle.
//
// Here permissions.ts imports users.ts for the default user, and users.ts
// imports permissions.ts for the list of roles. roles.ts is empty. A cycle
// usually means two modules share something that belongs on its own.
//
// Done when: permissions.ts loads, `canEdit` ranks the roles, and
// `guestCanEdit` reports that the default user, a guest, cannot edit.
import { defaultUser } from "./users.ts";

export const ROLES = ["viewer", "editor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function canEdit(role: Role): boolean {
	return ROLES.indexOf(role) >= ROLES.indexOf("editor");
}

export function guestCanEdit(): boolean {
	return canEdit(defaultUser.role);
}
