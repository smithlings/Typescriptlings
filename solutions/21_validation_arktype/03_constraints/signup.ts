// "string" accepts the empty string and a 10 MB essay. Say what the field
// really allows, in the definition, with TypeScript-style comparisons and
// built-in keywords:
//
//	"1 <= string <= 255"           length from 1 to 255
//	"0 < number.integer <= 100"    a whole number from 1 to 100
//	"string.email"                 an email address
//
// One trap: "string.url" accepts any URL, including javascript:alert(1).
// For a link you will put in an href, use "string.url.http", which allows
// only http and https.
//
// TODO:
//  1. Username: 3 to 20 characters.
//  2. Age: a whole number from 13 to 130.
//  3. Website, when given: an http or https URL only.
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
