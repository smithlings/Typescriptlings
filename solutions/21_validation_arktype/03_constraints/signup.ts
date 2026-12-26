// "string" accepts the empty string and a 10 MB essay; "number" accepts 12.5
// and -1. Say what the field really allows, in the definition, with
// TypeScript-style comparisons and built-in keywords:
//
//	"1 <= string <= 255"           length from 1 to 255
//	"0 < number.integer <= 100"    a whole number from 1 to 100
//	"string.email"                 an email address
//	"string.uuid"                  a UUID
//
// The keyword list is in node_modules/arktype/skills/arktype/SKILL.md.
//
// Done when: `problems` names no field for a valid signup and names each bad
// field once: a username outside 3 to 20 characters, an age that is not a
// whole number from 13 to 130, and a website that is not safe to put in a
// link (only http and https are).
import { type } from "arktype";

export const Signup = type({
	username: "3 <= string <= 20",
	email: "string.email",
	age: "13 <= number.integer <= 130",
	"website?": "string.url.http",
});

/** The fields that have a problem, each named once. */
export function problems(data: unknown): string[] {
	const out = Signup(data);
	return out instanceof type.errors ? [...new Set(out.issues.map((i) => i.path.join(".")))] : [];
}
