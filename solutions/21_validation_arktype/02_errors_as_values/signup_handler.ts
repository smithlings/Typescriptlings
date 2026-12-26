// A request body that fails validation is the client's mistake, and it is
// normal: forms get submitted half-filled. The client needs every problem at
// once, so it can fix them all in one go, and a thrown error turns that
// ordinary case into a 500.
//
// arktype has two ways to check data. Calling the type returns the parsed
// data or an ArkErrors; .assert() throws instead:
//
//	const out = Invite(body);
//	if (out instanceof type.errors) console.log(out.summary);
//
// out.issues is the list of problems. Each issue has a path (["email"]), a
// code and a message ("must be an email address"). Throwing is for data whose
// failure is a bug (chapter 10, 05).
//
// Done when: `createUser` answers 201 with the lowercased email for a valid
// body, and 400 with `{ errors: [{ path: "email", message: "..." }] }` for a
// bad body or a body that is not an object, without throwing. There is one
// entry for every problem, with the path joined into a text.
import { type } from "arktype";

const CreateUser = type({
	email: "string.email",
	name: "string > 0",
});

export interface Reply {
	status: number;
	body: unknown;
}

export function createUser(body: unknown): Reply {
	const input = CreateUser(body);
	if (input instanceof type.errors) {
		return { status: 400, body: { errors: input.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } };
	}
	return { status: 201, body: { email: input.email.toLowerCase(), name: input.name } };
}
